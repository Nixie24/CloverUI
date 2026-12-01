<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        modelValue?: boolean;
        disabled?: boolean;
        label?: string;
        number?: string | number;
        background?: boolean;
        bfParams?: Record<string, unknown> | (() => Record<string, unknown>);
    }>(),
    {
        modelValue: false,
        disabled: false,
        label: "",
        number: "",
        background: false,
        bfParams: undefined,
    },
);

const emit = defineEmits<{
    change: [checked: boolean];
    "update:modelValue": [checked: boolean];
    "value-change": [checked: boolean];
}>();

function handleInput(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    emit("update:modelValue", checked);
    emit("change", checked);
    emit("value-change", !props.modelValue);
}
</script>

<template>
    <label
        class="q-checkbox"
        :class="[
            {
                'is-checked': modelValue,
                'is-disabled': disabled,
                'is-number': number,
                'is-background': background,
            },
        ]"
    >
        <input
            type="checkbox"
            :disabled="disabled"
            :checked="modelValue"
            @input="handleInput"
        >
        <span class="q-checkbox__input" :data-number="number" />
        <span v-if="label" class="q-checkbox__label">{{ label }}</span>
    </label>
</template>

<style scoped>
.q-checkbox {
    align-items: center;
    display: inline-flex;
    position: relative;
}

.q-checkbox input[type="checkbox"] {
    position: absolute;
    visibility: hidden;
}

.q-checkbox__input {
    align-items: center;
    background-color: transparent;
    border: 1px solid var(--fill_standard_primary);
    border-radius: 50%;
    box-sizing: border-box;
    display: flex;
    height: 16px;
    justify-content: center;
    position: relative;
    vertical-align: middle;
    width: 16px;
}

.q-checkbox__input::after {
    background-color: transparent;
    border-bottom: 1.5px solid var(--on_brand_primary);
    border-bottom-left-radius: 1px;
    border-left: 1.5px solid var(--on_brand_primary);
    box-sizing: border-box;
    content: attr(data-number);
    display: none;
    height: 5px;
    position: absolute;
    transform: rotate(-45deg) translate(1px) translateY(-1px);
    transform-origin: center;
    width: 9px;
}

.q-checkbox__label {
    margin-left: 5px;
    margin-right: 10px;
}

.q-checkbox:not(.is-disabled):not(.is-checked):hover .q-checkbox__input {
    background-color: var(--overlay_hover);
}

.q-checkbox:not(.is-disabled):not(.is-checked):hover .q-checkbox__input::after {
    background-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
}

.q-checkbox:not(.is-disabled):not(.is-checked):active .q-checkbox__input {
    background-color: var(--overlay_pressed);
}

.q-checkbox:not(.is-disabled):not(.is-checked):active .q-checkbox__input::after {
    background-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
}

.q-checkbox.is-checked .q-checkbox__input {
    background-color: var(--brand_standard);
    border-color: var(--brand_standard);
}

.q-checkbox.is-checked .q-checkbox__input:hover {
    background-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
    border-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
}

.q-checkbox.is-checked .q-checkbox__input:active {
    background-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
    border-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
}

.q-checkbox.is-checked .q-checkbox__input:active::after {
    display: block;
    opacity: 0.5;
}

.q-checkbox.is-checked .q-checkbox__input::after {
    display: block;
}

.q-checkbox.is-disabled {
    cursor: not-allowed;
    opacity: 0.3;
}

.q-checkbox.is-number .q-checkbox__input::after {
    border: none;
    color: var(--icon_white);
    font-family: "PingFang SC", sans-serif;
    height: fit-content;
    transform: scale(0.7) translate(-0.5px);
    width: fit-content;
}

.q-checkbox.is-background .q-checkbox__input {
    background-color: var(--fill_standard_primary);
    border-color: var(--icon_white);
}

.q-checkbox.is-background .q-checkbox__input:hover {
    background-color: var(--overlay_hover);
    border-color: var(--nt_icon_white_2_overlay_hover_2_mix);
}

.q-checkbox.is-background .q-checkbox__input:active {
    background-color: var(--overlay_pressed);
    border-color: var(--nt_icon_white_2_overlay_pressed_2_mix);
}

.q-checkbox.is-background.is-checked .q-checkbox__input {
    background-color: var(--brand_standard);
    border-color: var(--icon_white);
}

.q-checkbox.is-background.is-checked .q-checkbox__input:hover {
    background-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
    border-color: var(--nt_icon_white_2_overlay_hover_2_mix);
}

.q-checkbox.is-background.is-checked .q-checkbox__input:active {
    background-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
    border-color: var(--nt_icon_white_2_overlay_pressed_2_mix);
}
</style>
