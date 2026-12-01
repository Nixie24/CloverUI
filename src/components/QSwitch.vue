<script setup lang="ts">
import { watch } from "vue";

const props = withDefaults(
    defineProps<{
        modelValue?: boolean;
        disabled?: boolean;
        bfParams?: Record<string, unknown>;
    }>(),
    {
        modelValue: false,
        disabled: false,
        bfParams: () => ({}),
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    change: [value: boolean];
    click: [value: boolean];
}>();

watch(
    () => props.modelValue,
    value => emit("change", value),
);

function handleClick() {
    if (props.disabled) {
        return;
    }
    const next = !props.modelValue;
    emit("update:modelValue", next);
    emit("click", next);
}
</script>

<template>
    <div
        class="q-switch"
        :class="[{ 'is-active': modelValue, 'is-disabled': disabled }]"
        @click="handleClick"
    >
        <span class="q-switch__handle" />
    </div>
</template>

<style scoped>
.q-switch {
    background-color: var(--fill_standard_primary);
    border-radius: 14px;
    box-sizing: border-box;
    display: inline-flex;
    padding: 3px;
    position: relative;
    transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);
    width: 28px;
}

.q-switch:not(.is-disabled):hover {
    background-color: var(--overlay_hover);
}

.q-switch:not(.is-disabled):active {
    background-color: var(--overlay_pressed);
}

.q-switch__handle {
    background: var(--on_brand_primary);
    border-radius: 5px;
    box-shadow: 0 2px 4px #00000017;
    box-sizing: border-box;
    display: inline-block;
    height: 10px;
    position: relative;
    transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);
    width: 10px;
    z-index: 2;
}

.q-switch__handle::before {
    background: var(--icon_white);
    border-radius: 5px;
    content: "";
    display: block;
    height: 10px;
    left: 0;
    position: absolute;
    top: 0;
    transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);
    width: 10px;
    z-index: 1;
}

.q-switch.is-active {
    background-color: var(--brand_standard);
}

.q-switch.is-active:hover {
    background-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
}

.q-switch.is-active:active {
    background-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
}

.q-switch.is-active .q-switch__handle {
    transform: translate(12px);
}

.q-switch:not(.is-disabled):active .q-switch__handle::before {
    transform: translate(1px);
    width: 12px;
}

.q-switch:not(.is-disabled).is-active:active .q-switch__handle::before {
    transform: translate(-2px);
    width: 12px;
}

.q-switch.is-disabled {
    cursor: not-allowed;
    opacity: 0.3;
}
</style>
