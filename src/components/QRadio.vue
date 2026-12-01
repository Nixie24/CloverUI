<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        modelValue?: boolean | string | number;
        value?: boolean | string | number;
        disabled?: boolean;
        label?: string;
    }>(),
    {
        modelValue: "",
        value: undefined,
        disabled: false,
        label: "",
    },
);

const emit = defineEmits<{
    change: [value: boolean | string | number | undefined];
    "update:modelValue": [value: boolean | string | number | undefined];
}>();

function handleLabelClick() {
    if (props.disabled) {
        return;
    }
    emit("update:modelValue", props.value);
    emit("change", props.value);
}
</script>

<template>
    <label
        class="q-radio"
        :class="[
            { 'is-checked': modelValue === value, 'is-disabled': disabled },
        ]"
        @click="handleLabelClick"
    >
        <span class="q-radio__input" />
        <span v-if="label" class="q-radio__label">{{ label }}</span>
    </label>
</template>

<style scoped>
.q-radio {
    align-items: center;
    display: inline-flex;
    position: relative;
}

.q-radio__input {
    align-items: center;
    background-color: transparent;
    border: 1px solid var(--fill_standard_primary);
    border-radius: 50%;
    box-sizing: border-box;
    display: flex;
    height: 18px;
    justify-content: center;
    position: relative;
    vertical-align: middle;
    width: 18px;
}

.q-radio__input::after {
    background-color: var(--brand_standard);
    border-radius: 10px;
    content: "";
    height: 10px;
    position: absolute;
    visibility: hidden;
    width: 10px;
}

.q-radio__label {
    margin-left: 5px;
    margin-right: 10px;
}

.q-radio:not(.is-disabled):hover .q-radio__input {
    background-color: var(--overlay_hover);
}

.q-radio:not(.is-disabled):hover .q-radio__input::after {
    background-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
}

.q-radio:not(.is-disabled):active .q-radio__input {
    background-color: var(--overlay_pressed);
}

.q-radio:not(.is-disabled):active .q-radio__input::after {
    background-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
}

.q-radio.is-disabled {
    cursor: not-allowed;
    opacity: 0.3;
}

.q-radio.is-checked .q-radio__input::after {
    visibility: visible;
}
</style>
