<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        bgColor?: string;
        color?: string;
        width?: number;
        strokeWidth?: number;
        percent?: number;
        showInitialProgress?: boolean;
    }>(),
    {
        bgColor: "#e0e0e0",
        color: "var(--brand_standard)",
        width: 80,
        strokeWidth: 4,
        percent: 0,
        showInitialProgress: true,
    },
);

const x1 = computed(() => props.strokeWidth * 2);
const x2 = computed(() => x1.value + props.width);
const y = computed(() => props.strokeWidth * 2);
const length = computed(() => x1.value + props.percent * props.width / 100);
const style = computed(
    () => `width: ${props.width + x1.value * 2}px; height: ${y.value * 2}px; padding: 0px 4px`,
);
const strokeLineCap = computed(() => props.percent || props.showInitialProgress
    ? "round"
    : "butt");
</script>

<template>
    <svg :style="style">
        <line
            :x1="x1"
            :y1="y"
            :x2="x2"
            :y2="y"
            :stroke="bgColor"
            :stroke-width="strokeWidth"
            stroke-linecap="round"
        />
        <line
            :x1="x1"
            :y1="y"
            :x2="length"
            :y2="y"
            :stroke="color"
            :stroke-width="strokeWidth"
            :stroke-linecap="strokeLineCap"
        />
    </svg>
</template>
