<script setup lang="ts">
import { computed } from "vue";
import { iconSizes } from "./icon-sizes";

const props = withDefaults(
    defineProps<{
        name?: string;
        color?: string;
        size?: string | number;
        isBold?: boolean;
    }>(),
    {
        name: "expression",
        color: "inherit",
        size: "1em",
        isBold: false,
    },
);

// QQ 的图标走自定义协议，/_upper_/ 会被解析到程序资源目录
const DEFAULT_ICON_BASE = "/_upper_/resource/icons";

// 这几个图标没有 _16/_24 变体，名字原样使用
const NO_SIZE_SUFFIX = new Set([
    "tips_done",
    "tips_noraml",
    "tips_warning",
    "add_circle",
]);

const iconBase = computed(() => {
    const config = (window as unknown as { PCQQKIT_SVG_CONFIG?: { base?: string } })
        .PCQQKIT_SVG_CONFIG;
    const base = config?.base || DEFAULT_ICON_BASE;
    return base.replace(/\/+$/, "");
});

const formattedName = computed(() =>
    props.name.replace(/[^\w -]/g, "").replace(/_12|_16|_24|_48/g, ""),
);

const isOldIcon = computed(() => /^[A-Z]/.test(formattedName.value.charAt(0)));

const svgName = computed(() => {
    if (isOldIcon.value || NO_SIZE_SUFFIX.has(formattedName.value)) {
        return formattedName.value;
    }
    const mapped = iconSizes[formattedName.value];
    const fallbackSize = props.isBold ? 24 : 16;
    return `${formattedName.value}_${mapped ?? fallbackSize}`;
});

const svgBase = computed(() => isOldIcon.value
    ? `${iconBase.value}/oldIcons`
    : iconBase.value);

const svgUrl = computed(() => `${svgBase.value}/${svgName.value}.svg#${svgName.value}`);

const cssSize = computed(() => {
    const { size } = props;
    return typeof size === "number" || /^\d*$/.test(size)
        ? `${size}px`
        : size;
});

// 只在显式指定颜色时写内联 color，否则让宿主的 .q-icon 规则决定
const iconStyle = computed(() => {
    const style: Record<string, string> = {
        width: cssSize.value,
        height: cssSize.value,
    };
    if (props.color !== "inherit") {
        style.color = props.color;
    }
    return style;
});
</script>

<template>
    <svg class="q-svg-icon q-icon" :style="iconStyle">
        <use :href="svgUrl" />
    </svg>
</template>

<style scoped>
.q-svg-icon,
.q-icon {
    align-items: center;
    color: inherit;
    display: inline-flex;
    justify-content: center;
}

.q-svg-icon {
    vertical-align: middle;
}
</style>
