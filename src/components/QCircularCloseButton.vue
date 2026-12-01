<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        isFocus?: boolean;
        theme?: "light" | "dark";
    }>(),
    {
        isFocus: true,
        theme: "light",
    },
);

const active =
    "<svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12Z\" fill=\"#EC6A5E\"/>\n<path d=\"M11.75 6C11.75 9.17564 9.17564 11.75 6 11.75C2.82436 11.75 0.25 9.17564 0.25 6C0.25 2.82436 2.82436 0.25 6 0.25C9.17564 0.25 11.75 2.82436 11.75 6Z\" stroke=\"black\" stroke-opacity=\"0.12\" stroke-width=\"0.5\"/>\n</svg>\n";
const hover =
    "<svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12Z\" fill=\"#ED6A5F\"/>\n<rect x=\"3.24219\" y=\"8.00439\" width=\"6.73548\" height=\"0.851613\" transform=\"rotate(-45 3.24219 8.00439)\" fill=\"#7E0508\"/>\n<rect x=\"3.24219\" y=\"3.84375\" width=\"0.851613\" height=\"6.73548\" transform=\"rotate(-45 3.24219 3.84375)\" fill=\"#7E0508\"/>\n</svg>\n";
const pressed =
    "<svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12Z\" fill=\"#EC6A5E\"/>\n<path d=\"M11.75 6C11.75 9.17564 9.17564 11.75 6 11.75C2.82436 11.75 0.25 9.17564 0.25 6C0.25 2.82436 2.82436 0.25 6 0.25C9.17564 0.25 11.75 2.82436 11.75 6Z\" stroke=\"black\" stroke-opacity=\"0.12\" stroke-width=\"0.5\"/>\n<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12Z\" fill=\"black\" fill-opacity=\"0.15\"/>\n<rect x=\"3.24219\" y=\"8.00439\" width=\"6.73548\" height=\"0.851613\" transform=\"rotate(-45 3.24219 8.00439)\" fill=\"#7E0508\"/>\n<rect x=\"3.24219\" y=\"3.84375\" width=\"0.851613\" height=\"6.73548\" transform=\"rotate(-45 3.24219 3.84375)\" fill=\"#7E0508\"/>\n</svg>\n";

const inactive = computed(() => props.theme === "light"
    ? "<svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12Z\" fill=\"url(#paint0_radial_8640_39542)\"/>\n<path d=\"M11.75 6C11.75 9.17564 9.17564 11.75 6 11.75C2.82436 11.75 0.25 9.17564 0.25 6C0.25 2.82436 2.82436 0.25 6 0.25C9.17564 0.25 11.75 2.82436 11.75 6Z\" stroke=\"black\" stroke-opacity=\"0.12\" stroke-width=\"0.5\"/>\n<defs>\n<radialGradient id=\"paint0_radial_8640_39542\" cx=\"0\" cy=\"0\" r=\"1\" gradientUnits=\"userSpaceOnUse\" gradientTransform=\"translate(6 6) rotate(90) scale(15)\">\n<stop stop-color=\"#CECDCD\"/>\n<stop offset=\"1\" stop-color=\"#D7D7D7\" stop-opacity=\"0.6\"/>\n</radialGradient>\n</defs>\n</svg>\n"
    : "<svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12Z\" fill=\"#58595B\"/>\n</svg>\n");
</script>

<template>
    <div class="circle">
        <i v-if="!isFocus" class="inactive" v-html="inactive" />
        <i v-if="isFocus" class="active" v-html="active" />
        <i v-if="isFocus" class="hover" v-html="hover" />
        <i v-if="isFocus" class="pressed" v-html="pressed" />
    </div>
</template>

<style scoped>
.circle {
    align-items: center;
    display: flex;
    height: 12px;
    justify-content: center;
    margin: 5px 0 0 8px;
    outline: none;
    width: 12px;
}

.circle .hover,
.circle .pressed,
.circle:hover .active,
.circle:hover .inactive {
    display: none;
}

.circle:hover .hover {
    display: inline;
}

.circle:active .active,
.circle:active .hover,
.circle:active .inactive {
    display: none;
}

.circle:active .pressed {
    display: inline;
}
</style>
