<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        name?: string;
        size?: string | number;
    }>(),
    {
        name: "LoadingWhite",
        size: 16,
    },
);

// QQ 的加载图是加密的位图资源，这里用同尺寸的 SVG 环形动画近似
const COLOR_MAP: Record<string, string> = {
    LoadingWhite: "#ffffff",
    LoadingBlack: "rgba(0, 0, 0, .55)",
    LoadingRed: "#fa5151",
};

const cssSize = computed(() => {
    const { size } = props;
    return typeof size === "number" || /^\d*$/.test(size)
        ? `${size}px`
        : size;
});

const iconStyle = computed(() => ({
    width: cssSize.value,
    height: cssSize.value,
    color: COLOR_MAP[props.name] ?? "currentColor",
    display: "inline-block",
}));
</script>

<template>
    <i class="q-icon q-icon-animate" :style="iconStyle">
        <span class="q-icon-animate-content">
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" stroke-opacity=".2" />
                <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0 8 8"
                        to="360 8 8"
                        dur="0.9s"
                        repeatCount="indefinite"
                    />
                </path>
            </svg>
        </span>
    </i>
</template>

<style scoped>
.q-icon-animate-content {
    display: block;
    height: 100%;
    width: 100%;
}
</style>
