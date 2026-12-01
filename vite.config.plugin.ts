import { fileURLToPath, URL } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

/*
 * renderer.js 以纯文本注入主世界执行，没法额外加载 CSS 文件。
 * 组件样式现在都在各 SFC 的 scoped 块里，构建时会被抽成独立 CSS，
 * 这里把它塞回入口 chunk，加载时挂到 head。
 */
function inlineCss(): Plugin {
    return {
        name: "clover-inline-css",
        apply: "build",
        enforce: "post",
        generateBundle(_options, bundle) {
            let css = "";
            for (const [fileName, output] of Object.entries(bundle)) {
                if (output.type === "asset" && fileName.endsWith(".css")) {
                    css += String(output.source);
                    delete bundle[fileName];
                }
            }
            if (!css) {
                return;
            }
            // renderer 入口在文档解析前执行，此时 document.head 还不存在，要等 DOMContentLoaded
            const inject = `(function(){var s=document.createElement("style");s.textContent=${JSON.stringify(css)};function a(){(document.head||document.documentElement).appendChild(s)}document.head?a():document.addEventListener("DOMContentLoaded",a,{once:true})})();\n`;
            for (const output of Object.values(bundle)) {
                if (output.type === "chunk" && output.isEntry) {
                    output.code = inject + output.code;
                }
            }
        },
    };
}

/*
 * CloverNT 插件的 renderer 入口。CloverCore 把 rendererEntry 当纯文本
 * 读出来，在主世界里以 (function(){ ... })() 执行，因此这里必须产出
 * 自包含的 IIFE，Vue 不能 external。
 */
export default defineConfig({
    plugins: [
        vue(),
        inlineCss(),
    ],
    // lib 模式不会替换 process.env.NODE_ENV，而 renderer 里没有 process
    define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
    },
    build: {
        lib: {
            entry: fileURLToPath(new URL("./src/plugin/preview.ts", import.meta.url)),
            formats: ["iife"],
            name: "CloverUiPreview",
            fileName: () => "renderer.js",
        },
        outDir: "dist",
        emptyOutDir: false,
        target: "es2021",
        sourcemap: true,
    },
});
