<script setup lang="ts">
import { computed } from "vue";
import QIconAnimate from "./QIconAnimate.vue";

const props = withDefaults(
    defineProps<{
        theme?: "primary" | "secondary" | "error";
        size?: "large" | "middle" | "small" | "default";
        loading?: boolean;
        disabled?: boolean;
        bfParams?: Record<string, unknown> | (() => Record<string, unknown>);
    }>(),
    {
        theme: "primary",
        size: "middle",
        loading: false,
        disabled: false,
        bfParams: () => ({}),
    },
);

const emit = defineEmits<{
    click: [event: MouseEvent];
    "click-on-loading": [event: MouseEvent];
}>();

const classes = computed(() => [
    "q-button",
    `q-button--${props.theme}`,
    `q-button--${props.size}`,
    props.loading ? "loading" : "",
]);

const loadingIconName = computed(() => props.theme === "secondary"
    ? "LoadingBlack"
    : "LoadingWhite");

function handleClick(event: MouseEvent) {
    if (props.disabled) {
        return;
    }
    if (props.loading) {
        emit("click-on-loading", event);
        return;
    }
    emit("click", event);
}
</script>

<template>
    <button
        :class="classes"
        type="button"
        :aria-disabled="disabled"
        :aria-busy="loading"
        @click="handleClick"
    >
        <QIconAnimate
            v-if="loading"
            class="q-button__loading-icon"
            :name="loadingIconName"
            :size="14"
        />
        <span class="q-button__slot-warp"><slot /></span>
    </button>
</template>

<style scoped>
.q-button {
    align-items: center;
    background-color: var(--brand_standard);
    border: 1px solid;
    border-radius: 4px;
    display: inline-flex;
    font-family: inherit;
    font-size: 14px;
    justify-content: center;
    line-height: 18px;
    outline: none;
    padding: 5px 11px;
    position: relative;
    vertical-align: text-bottom;
}

.q-button:not(:last-child) {
    margin-right: 8px;
}

.q-button[aria-disabled="true"] {
    cursor: not-allowed;
}

.q-button--large {
    border-radius: 12px;
    font-size: 16px;
    font-weight: 500;
    height: 40px;
    line-height: 22px;
    padding: 8px 11px;
}

.q-button--large,
.q-button--middle {
    -electron-corner-smoothing: 100%;
    min-width: 78px;
}

.q-button--middle {
    border-radius: 10px;
    height: 32px;
    line-height: 20px;
}

.q-button--small {
    border-radius: 14px;
    font-size: 12px;
    height: 28px;
    line-height: 16px;
    min-width: 58px;
    padding: 5px 11px;
}

.q-button__loading-icon {
    margin-right: 4px;
}

.q-button--primary {
    background-color: var(--brand_standard);
    border-color: var(--brand_standard);
    color: var(--on_brand_primary);
}

.q-button--primary:hover {
    background: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
    border-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
}

.q-button--primary:active {
    background: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
    border-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
}

.q-button--primary:active span {
    opacity: 0.5;
}

.q-button--primary[aria-disabled="true"] {
    background-color: var(--brand_standard);
    border-color: var(--brand_standard);
    opacity: 0.3;
}

.q-button--secondary {
    background-color: transparent;
    border-color: var(--fill_standard_primary);
    color: var(--text_primary);
}

.q-button--secondary:hover {
    background-color: var(--overlay_hover);
}

.q-button--secondary:active {
    background-color: var(--overlay_pressed);
}

.q-button--secondary:active span {
    opacity: 0.5;
}

.q-button--secondary[aria-disabled="true"] {
    background-color: transparent;
    opacity: 0.3;
}

.q-button--error {
    background-color: var(--feedback_error);
    border-color: var(--feedback_error);
    color: var(--text_white);
}

.q-button--error:hover {
    background-color: var(--nt_feedback_error_2_overlay_hover_brand_2_mix);
    border-color: var(--nt_feedback_error_2_overlay_hover_brand_2_mix);
}

.q-button--error:active {
    background-color: var(--nt_feedback_error_2_overlay_pressed_brand_2_mix);
    border-color: var(--nt_feedback_error_2_overlay_pressed_brand_2_mix);
}

.q-button--error:active span {
    opacity: 0.5;
}

.q-button--error[aria-disabled="true"] {
    background-color: var(--feedback_error);
    border-color: var(--feedback_error);
    opacity: 0.3;
}

.q-button .q-button__slot-warp {
    align-items: center;
    display: flex;
}

.q-button__slot-warp :deep(.q-icon:first-child) {
    margin-right: 4px;
}

.q-button__slot-warp :deep(.q-icon:last-child) {
    margin-left: 4px;
}
</style>
