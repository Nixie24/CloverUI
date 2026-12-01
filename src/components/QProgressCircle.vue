<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = withDefaults(
    defineProps<{
        showFilling?: boolean;
        bgColor?: string;
        colorFilling?: string;
        color?: string;
        r?: number;
        strokeWidth?: number;
        percent?: number;
        rotate?: boolean;
        rotateSpeed?: number;
    }>(),
    {
        showFilling: false,
        bgColor: "var(--border_dark)",
        colorFilling: "var(--bg_top_standard)",
        color: "var(--brand_standard)",
        r: 16,
        strokeWidth: 4,
        percent: 0,
        rotate: false,
        rotateSpeed: 0,
    },
);

const circle = ref<SVGSVGElement>();

const cx = computed(() => props.r + props.strokeWidth);
const width = computed(() => cx.value * 2);
const style = computed(() => `width: ${width.value}px; height: ${width.value}px;`);
const loadingRatio = computed(() => Math.floor(2 * Math.PI * props.r) * props.percent / 100);
const validRotateSpeed = computed(() => typeof props.rotateSpeed !== "number" || Number.isNaN(props.rotateSpeed)
    ? 0
    : Math.max(0, props.rotateSpeed));

let animation: Animation | null = null;

function createAnimation() {
    if (!props.rotate || !circle.value) {
        return;
    }
    if (!animation) {
        const effect = new KeyframeEffect(
            circle.value,
            [
                { transform: "rotate(-90deg)" },
                { transform: "rotate(270deg)" },
            ],
            { duration: 1000, iterations: Infinity },
        );
        animation = new Animation(effect, document.timeline);
    }
    animation.updatePlaybackRate(validRotateSpeed.value);
    animation.play();
}

watch(
    () => props.rotate,
    rotate => {
        if (!animation) {
            if (rotate) {
                createAnimation();
            }
            return;
        }
        if (rotate) {
            animation.play();
        }
        else {
            animation.cancel();
        }
    },
);

watch(validRotateSpeed, speed => {
    if (animation) {
        animation.updatePlaybackRate(speed);
    }
});

onMounted(createAnimation);
onBeforeUnmount(() => animation?.cancel());
</script>

<template>
    <div class="q-progress-circle" :style="style">
        <svg
            ref="circle"
            :width="width"
            :height="width"
            style="transform: rotate(270deg)"
        >
            <circle
                v-if="showFilling"
                :cx="cx"
                :cy="cx"
                :r="r - strokeWidth / 2"
                :fill="colorFilling"
            />
            <circle
                :cx="cx"
                :cy="cx"
                :r="r"
                fill="none"
                :stroke="bgColor"
                :stroke-width="strokeWidth"
                stroke-linecap="round"
            />
            <circle
                :cx="cx"
                :cy="cx"
                :r="r"
                fill="none"
                :stroke="color"
                :stroke-width="strokeWidth"
                stroke-linecap="round"
                :stroke-dasharray="`${loadingRatio}, 10000`"
            />
        </svg>
        <div class="content">
            <slot />
        </div>
    </div>
</template>

<style scoped>
.q-progress-circle {
    position: relative;
}

.q-progress-circle .content {
    align-items: center;
    display: flex;
    inset: 0;
    justify-content: center;
    position: absolute;
}
</style>
