import { spawnSync } from "node:child_process";
import {
    cpSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve, sep } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

interface ManifestUnit {
    entry?: unknown;
    preloadEntry?: unknown;
    rendererEntry?: unknown;
    logo?: unknown;
}

interface Manifest extends ManifestUnit {
    name?: unknown;
    version?: unknown;
    plugins?: unknown;
}

const root = fileURLToPath(new URL("../", import.meta.url));
const distDir = join(root, "dist");

function fail(message: string): never {
    console.error(`打包失败：${message}`);
    process.exit(1);
}

function nonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.length > 0;
}

function readManifest(): Manifest {
    const manifestPath = join(root, "clover.json");
    try {
        const parsed: unknown = JSON.parse(readFileSync(manifestPath, "utf8"));
        if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
            fail("clover.json 的根节点必须是对象");
        }
        return parsed;
    }
    catch (error) {
        fail(`读取 clover.json 失败：${error instanceof Error
            ? error.message
            : String(error)}`);
    }
}

/* 收集 manifest 声明过的所有运行时文件；未声明的产物不进包。 */
function collectEntries(manifest: Manifest): string[] {
    const units: ManifestUnit[] = [manifest];
    if (Array.isArray(manifest.plugins)) {
        for (const unit of manifest.plugins) {
            if (unit !== null && typeof unit === "object" && !Array.isArray(unit)) {
                units.push(unit as ManifestUnit);
            }
        }
    }

    const entries = new Set<string>();
    for (const unit of units) {
        for (const value of [
            unit.entry,
            unit.preloadEntry,
            unit.rendererEntry,
            unit.logo,
        ]) {
            if (nonEmptyString(value)) {
                entries.add(value);
            }
        }
    }
    return [...entries];
}

function resolveInsideRoot(relativePath: string): string {
    if (isAbsolute(relativePath)) {
        fail(`manifest 中的路径必须是相对路径：${relativePath}`);
    }
    const absolute = resolve(root, relativePath);
    if (absolute !== root && !absolute.startsWith(root.endsWith(sep)
        ? root
        : root + sep)) {
        fail(`manifest 中的路径越出仓库目录：${relativePath}`);
    }
    return absolute;
}

function copyEntry(relativePath: string, targetRoot: string): void {
    const source = resolveInsideRoot(relativePath);
    if (!existsSync(source)) {
        fail(`manifest 引用的文件不存在：${relativePath}（先运行 pnpm build）`);
    }
    const target = join(targetRoot, relativePath);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(source, target, {
        recursive: statSync(source).isDirectory(),
    });
}

function formatSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} kB`;
    }
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const manifest = readManifest();
if (!nonEmptyString(manifest.name)) {
    fail("clover.json 缺少 name");
}
const pluginName = manifest.name;
/* 与 CloverNT 的 isValidPluginNameSyntax 保持一致，避免生成装不上的包 */
function isValidPluginName(name: string): boolean {
    if (name === "." || name === "..") {
        return false;
    }
    for (const char of name) {
        const code = char.codePointAt(0) ?? 0;
        if (
            code < 0x20
            || code === 0x7F
            || char === "/"
            || char === "\\"
            || char === ":"
            || char === "#"
        ) {
            return false;
        }
    }
    return true;
}
if (!isValidPluginName(pluginName)) {
    fail(`插件名不合法：${pluginName}`);
}

const entries = collectEntries(manifest);
if (entries.length === 0) {
    fail("clover.json 没有声明任何 entry / preloadEntry / rendererEntry");
}

const stage = mkdtempSync(join(tmpdir(), "clovernt-plugin-"));
const pluginDir = join(stage, pluginName);
/* 版本号只用于归档文件名，清掉路径分隔符等非法字符 */
const version = nonEmptyString(manifest.version)
    ? `-${manifest.version.replaceAll(/[^\w.+-]/g, "_")}`
    : "";
const archiveName = `${pluginName}${version}.zip`;
const archivePath = join(distDir, archiveName);

try {
    mkdirSync(pluginDir, { recursive: true });
    cpSync(join(root, "clover.json"), join(pluginDir, "clover.json"));
    for (const entry of entries) {
        copyEntry(entry, pluginDir);
    }

    mkdirSync(distDir, { recursive: true });
    // zip 会向已有归档追加内容，先删掉旧包，避免残留上一次的文件
    rmSync(archivePath, { force: true });

    const result = spawnSync("zip", [
        "-q",
        "-r",
        "-X",
        archivePath,
        pluginName,
    ], {
        cwd: stage,
        stdio: "inherit",
    });
    if (result.error) {
        fail(`无法执行 zip：${result.error.message}`);
    }
    if (result.status !== 0) {
        fail(`zip 退出码 ${result.status}`);
    }

    const size = statSync(archivePath).size;
    console.log(`已生成 ${archivePath}（${formatSize(size)}）`);
    console.log("包含：");
    console.log(`  ${pluginName}/clover.json`);
    for (const entry of entries) {
        console.log(`  ${pluginName}/${entry}`);
    }
}
finally {
    rmSync(stage, { recursive: true, force: true });
}
