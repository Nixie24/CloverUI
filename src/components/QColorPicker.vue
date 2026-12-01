<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = withDefaults(
    defineProps<{
        modelValue?: string;
    }>(),
    {
        modelValue: "#0099ff",
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: string];
    change: [value: string];
}>();

const hue = ref(0);
const saturation = ref(100);
const brightness = ref(100);

const panel = ref<HTMLDivElement>();
const blacknessBar = ref<HTMLDivElement>();
const dragging = ref<"panel" | "blackness" | null>(null);

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
}

function hexToRgb(hex: string): [number, number, number] {
    const normalized = hex.replace("#", "");
    const full = normalized.length === 3
        ? normalized.split("").map(char => char + char).join("")
        : normalized.padEnd(6, "0").slice(0, 6);
    return [
        Number.parseInt(full.slice(0, 2), 16) || 0,
        Number.parseInt(full.slice(2, 4), 16) || 0,
        Number.parseInt(full.slice(4, 6), 16) || 0,
    ];
}

const toHex = (value: number) => clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");

function rgbToHex(r: number, g: number, b: number) {
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;
    let h = 0;
    if (delta !== 0) {
        if (max === rn) {
            h = 60 * ((gn - bn) / delta % 6);
        }
        else if (max === gn) {
            h = 60 * ((bn - rn) / delta + 2);
        }
        else {
            h = 60 * ((rn - gn) / delta + 4);
        }
    }
    // 保留小数，避免 hex → hsv → hex 往返时丢精度
    return [
        (h + 360) % 360,
        max === 0
            ? 0
            : delta / max * 100,
        max * 100,
    ];
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
    const sn = s / 100;
    const vn = v / 100;
    const c = vn * sn;
    const x = c * (1 - Math.abs(h / 60 % 2 - 1));
    const m = vn - c;
    let rgb: [number, number, number];
    if (h < 60) {
        rgb = [c, x, 0];
    }
    else if (h < 120) {
        rgb = [x, c, 0];
    }
    else if (h < 180) {
        rgb = [0, c, x];
    }
    else if (h < 240) {
        rgb = [0, x, c];
    }
    else if (h < 300) {
        rgb = [x, 0, c];
    }
    else {
        rgb = [c, 0, x];
    }
    return rgb.map(channel => Math.round((channel + m) * 255)) as [number, number, number];
}

function syncFromHex(hex: string) {
    const [r, g, b] = hexToRgb(hex);
    const [h, s, v] = rgbToHsv(r, g, b);
    hue.value = h;
    saturation.value = s;
    brightness.value = v;
}

syncFromHex(props.modelValue);

const currentHex = computed(() => {
    const [r, g, b] = hsvToRgb(hue.value, saturation.value, brightness.value);
    return rgbToHex(r, g, b);
});

const displayHex = computed(() => currentHex.value.toUpperCase());

watch(
    () => props.modelValue,
    value => {
        if (value && value.toLowerCase() !== currentHex.value.toLowerCase()) {
            syncFromHex(value);
        }
    },
);

// QQ 用黑色遮罩的透明度表示黑度，和黑度条指针位置是同一个值
const blackness = computed(() => 100 - brightness.value);

const maskStyle = computed(() => ({
    background: `rgba(0, 0, 0, ${blackness.value / 100})`,
}));

// QQ 的指针用 left/top 百分比加 translate(-12px, -12px)，纵向对应白度（饱和度反比）
const panelPointerStyle = computed(() => ({
    left: `${hue.value / 360 * 100}%`,
    top: `${100 - saturation.value}%`,
}));

// 黑度条底色是纯色相，指针位置就是黑度
const blacknessHueStyle = computed(() => ({
    background: `hsl(${hue.value}, 100%, 50%)`,
}));

const blacknessPointerStyle = computed(() => ({
    left: `${blackness.value}%`,
}));

const previewStyle = computed(() => ({
    background: currentHex.value,
    boxShadow: `${currentHex.value} 0 0 0 2px`,
}));

// QQ 的输入框只放 6 位十六进制，"#" 由独立的 span 显示
const hexDigits = ref(displayHex.value.slice(1));

watch(displayHex, value => {
    hexDigits.value = value.slice(1);
});

function emitColor(hex: string) {
    emit("update:modelValue", hex);
    emit("change", hex);
}

function updatePanel(event: PointerEvent) {
    const rect = panel.value?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
        return;
    }
    hue.value = Math.round(clamp((event.clientX - rect.left) / rect.width, 0, 1) * 360);
    saturation.value = Math.round((1 - clamp((event.clientY - rect.top) / rect.height, 0, 1)) * 100);
    emitColor(currentHex.value);
}

function updateBlackness(event: PointerEvent) {
    const rect = blacknessBar.value?.getBoundingClientRect();
    if (!rect || rect.width === 0) {
        return;
    }
    brightness.value = Math.round((1 - clamp((event.clientX - rect.left) / rect.width, 0, 1)) * 100);
    emitColor(currentHex.value);
}

function onPointerDown(kind: "panel" | "blackness", event: PointerEvent) {
    dragging.value = kind;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    if (kind === "panel") {
        updatePanel(event);
    }
    else {
        updateBlackness(event);
    }
}

function onPointerMove(kind: "panel" | "blackness", event: PointerEvent) {
    if (dragging.value !== kind) {
        return;
    }
    if (kind === "panel") {
        updatePanel(event);
    }
    else {
        updateBlackness(event);
    }
}

function onPointerUp() {
    dragging.value = null;
}

function onHexInput(event: Event) {
    const value = (event.target as HTMLInputElement).value.trim();
    hexDigits.value = value;
    const digits = value.replace(/^#/, "");
    if (/^[\da-f]{6}$/i.test(digits)) {
        syncFromHex(`#${digits}`);
        emitColor(currentHex.value);
    }
}

interface EyeDropperResult {
    sRGBHex: string;
}

interface EyeDropperConstructor {
    new (): { open: () => Promise<EyeDropperResult> };
}

const EyeDropper = (globalThis as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;

// QQ 的图标 sprite，运行时由 QQ 文档根提供；写成常量避免被 Vite 当本地资源导入
const eyedropperIcon = "/_upper_/resource/icons/vacuum_pen_24.svg#vacuum_pen_24";

async function pickFromScreen() {
    if (!EyeDropper) {
        return;
    }
    try {
        const result = await new EyeDropper().open();
        syncFromHex(result.sRGBHex);
        emitColor(currentHex.value);
    }
    catch {
        // 用户取消吸管取色，保持原值
    }
}
</script>

<template>
    <div class="q-color-picker">
        <div class="q-color-picker-container">
            <div
                class="mask"
                :style="maskStyle"
            />
            <div
                ref="panel"
                class="q-color-picker-hue"
                @pointerdown="onPointerDown('panel', $event)"
                @pointermove="onPointerMove('panel', $event)"
                @pointerup="onPointerUp"
            >
                <div class="hue" />
                <div
                    class="pointer"
                    :style="panelPointerStyle"
                >
                    <div
                        class="pointer-circle"
                        :style="{ background: currentHex }"
                    />
                </div>
            </div>
            <div class="saturation-area">
                <div class="q-color-picker-saturation">
                    <div
                        class="hue"
                        :style="blacknessHueStyle"
                    />
                    <div class="blackness" />
                    <div
                        ref="blacknessBar"
                        class="q-color-picker-saturation-container"
                        @pointerdown="onPointerDown('blackness', $event)"
                        @pointermove="onPointerMove('blackness', $event)"
                        @pointerup="onPointerUp"
                    >
                        <div
                            class="pointer"
                            :style="blacknessPointerStyle"
                        >
                            <div class="pointer-handler" />
                        </div>
                    </div>
                </div>
                <i
                    v-if="EyeDropper"
                    class="q-svg-icon q-icon eye-dropper"
                    style="width: 18px; height: 18px; --340fd034: var(--text_primary);"
                    role="button"
                    tabindex="0"
                    aria-label="从屏幕取色"
                    @click="pickFromScreen"
                    @keydown.enter.prevent="pickFromScreen"
                    @keydown.space.prevent="pickFromScreen"
                >
                    <svg viewBox="0 0 24 24">
                        <use :xlink:href="eyedropperIcon" />
                    </svg>
                </i>
            </div>
        </div>
        <div class="input-area">
            <div
                class="color-preview"
                :style="previewStyle"
            />
            <div class="color-input">
                <span>#</span>
                <input
                    :value="hexDigits"
                    maxlength="6"
                    spellcheck="false"
                    @input="onHexInput"
                >
            </div>
        </div>
    </div>
</template>

<style scoped>
/* 以下规则在 QQ kit 里带 data-v 前缀，作用不到我们的节点，需要照抄 */
.q-color-picker-hue {
    height: 70px;
    margin-bottom: 5px;
    position: relative;
    width: 100%;
    z-index: 1;
}

.q-color-picker-hue .hue {
    border-radius: 4px;
    inset: 0;
    position: absolute;
    z-index: 2;
}

.q-color-picker-hue .pointer {
    position: absolute;
    transition: all 0.03s linear;
    z-index: 5;
}

.q-color-picker-hue .pointer-circle {
    border: 3px solid #fff;
    border-radius: 12px;
    box-shadow: var(--shadow_card_rest, 0 0 2px rgba(0, 0, 0, 0.4));
    box-sizing: border-box;
    height: 24px;
    transform: translate(-12px, -12px);
    width: 24px;
    z-index: 5;
}

.q-color-picker-saturation {
    box-sizing: border-box;
    height: 20px;
    margin-right: 8.4px;
    padding-left: 12px;
    position: relative;
    width: 220px;
}

.q-color-picker-saturation-container {
    height: 20px;
    position: relative;
    width: 198px;
}

.q-color-picker-saturation-container .pointer {
    bottom: 0;
    position: absolute;
    top: 0;
    transition: all 0.03s linear;
    width: 1px;
    z-index: 5;
}

.q-color-picker-saturation-container .pointer-handler {
    border: 3px solid #fff;
    border-radius: 12px;
    box-shadow: var(--shadow_card_rest, 0 0 2px rgba(0, 0, 0, 0.4));
    box-sizing: border-box;
    height: 24px;
    position: relative;
    transform: translate(-12px, -2px);
    width: 24px;
    z-index: 5;
}

.q-color-picker-saturation .blackness,
.q-color-picker-saturation .hue {
    background: linear-gradient(270deg, #fff, transparent), linear-gradient(90deg, transparent, #000);
    background-blend-mode: multiply;
    border-radius: 11px;
    inset: 0;
    overflow: hidden;
    position: absolute;
}

.q-svg-icon {
    color: black;
}

.eye-dropper {
    cursor: pointer;
}

.eye-dropper svg {
    height: 100%;
    width: 100%;
}
</style>
