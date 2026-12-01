<script setup lang="ts">
import { computed, ref } from "vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        modelValue?: string;
        placeholder?: string;
        disabled?: boolean;
        maxlength?: number;
        showWordLimit?: boolean;
        autofocus?: boolean;
    }>(),
    {
        modelValue: "",
        placeholder: "",
        disabled: false,
        maxlength: undefined,
        showWordLimit: false,
        autofocus: false,
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: string];
    change: [value: string];
    submit: [event: KeyboardEvent];
    clear: [];
    focus: [event: FocusEvent];
    blur: [event: FocusEvent];
}>();

const inputRef = ref<HTMLInputElement>();
const focused = ref(false);

const wordLimit = computed(() => props.maxlength ?? 0);

function onInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    emit("update:modelValue", value);
    emit("change", value);
}

function onKeyDownEnter(event: KeyboardEvent) {
    emit("submit", event);
}

function clear() {
    emit("update:modelValue", "");
    emit("change", "");
    emit("clear");
    inputRef.value?.focus();
}

function focus() {
    inputRef.value?.focus();
}

defineExpose({ focus, clear, inputRef });
</script>

<template>
    <div class="q-search">
        <div
            class="q-search__input q-input"
            :class="{ disabled, 'is-focus': focused }"
        >
            <slot name="prefix">
                <span class="prefix">
                    <QIcon
                        name="search"
                        color="var(--icon_secondary)"
                        size="16"
                    />
                </span>
            </slot>
            <input
                ref="inputRef"
                :value="modelValue"
                :placeholder="placeholder"
                :disabled="disabled"
                :maxlength="maxlength"
                :autofocus="autofocus"
                spellcheck="false"
                type="text"
                @input="onInput"
                @keydown.enter="onKeyDownEnter"
                @focus="focused = true; emit('focus', $event)"
                @blur="focused = false; emit('blur', $event)"
            >
            <span
                v-if="showWordLimit"
                class="word-limit"
            >{{ modelValue.length }}/{{ wordLimit }}</span>
            <span
                v-if="$slots.suffix"
                class="suffix"
            >
                <slot name="suffix" />
            </span>
        </div>
    </div>
</template>

<style scoped>
.q-search {
    width: 100%;
}

.q-search__input {
    -electron-corner-smoothing: 100%;
    align-items: center;
    background-color: var(--fill_standard_secondary);
    border: 1px solid transparent;
    border-radius: 8px;
    box-sizing: border-box;
    display: inline-flex;
    height: 28px;
    padding: 3px 3px 3px 7px;
    position: relative;
    width: 100%;
}

.q-search__input.disabled {
    opacity: 0.5;
}

.q-search__input.is-focus {
    border-color: var(--brand_standard);
}

.q-search__input input {
    appearance: none;
    background-color: transparent;
    border: none;
    box-sizing: border-box;
    caret-color: var(--brand_standard);
    color: var(--text_primary);
    flex: 1;
    font-size: 14px;
    height: fit-content;
    line-height: 20px;
    min-width: 0;
    outline: none;
    padding: 0;
    width: 100%;
}

.q-search__input input::placeholder {
    color: var(--text_secondary);
}

.q-search__input :deep(.prefix) {
    margin-right: 2px;
}

.q-search__input :deep(.prefix) .q-svg-icon {
    color: var(--icon_secondary);
    height: 16px !important;
    width: 16px !important;
}

.q-search__input :deep(.suffix) {
    align-items: center;
    border-radius: 8px;
    display: flex;
    height: 24px;
    justify-content: center;
    overflow: hidden;
    width: 24px;
}

.q-search__input :deep(.suffix):hover {
    background-color: var(--overlay_hover, rgba(0, 0, 0, 0.04));
}

.q-search__input :deep(.suffix):active {
    background-color: var(--overlay_pressed, rgba(0, 0, 0, 0.12));
}

.q-search__input :deep(.suffix) .q-svg-icon {
    color: var(--icon_tertiary);
    height: 16px !important;
    width: 16px !important;
}

.q-search__input-icon {
    align-items: center;
    display: flex;
}

.q-search__input-icon.prefix {
    margin-right: 10px;
}

.q-search__input-icon.suffix {
    margin-left: 10px;
}

.q-search__input-text-prefix {
    color: var(--text_primary);
    font-size: 14px;
    margin-right: 5px;
    margin-top: -1px;
}

.q-search__input .word-limit {
    color: var(--text_secondary);
    flex-shrink: 0;
    font-size: var(--font_size_2, 12px);
    line-height: var(--line_height_2, 16px);
    margin-left: 5px;
    text-align: right;
}
</style>
