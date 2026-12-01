<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        modelValue?: string;
        size?: "large" | "default" | "small";
        type?: string;
        disabled?: boolean;
        readonly?: boolean;
        clearable?: boolean;
        placeholder?: string;
        prefix?: string;
        iconPrefix?: string;
        iconSuffix?: string;
        isTextarea?: boolean;
        maxlength?: number;
        rows?: number;
        showWordLimit?: boolean;
        showContextMenu?: boolean;
        inputTabindex?: number;
        autofocus?: boolean;
    }>(),
    {
        modelValue: "",
        size: "default",
        type: "text",
        disabled: false,
        readonly: false,
        clearable: true,
        placeholder: "",
        prefix: "",
        iconPrefix: "",
        iconSuffix: "",
        isTextarea: false,
        maxlength: 150,
        rows: 1,
        showWordLimit: false,
        showContextMenu: false,
        inputTabindex: 0,
        autofocus: false,
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: string];
    input: [event: Event];
    change: [event: Event];
    keyup: [event: KeyboardEvent];
    keydown: [event: KeyboardEvent];
    focus: [event: FocusEvent];
    blur: [event: FocusEvent];
    suffixClick: [];
    submit: [event: KeyboardEvent];
}>();

const inputRef = ref<HTMLInputElement>();
const textareaRef = ref<HTMLTextAreaElement>();
const value = ref(props.modelValue);
const focused = ref(false);
const isComposition = ref(false);

const wordCount = computed(() => value.value.length);
const suffixIcon = computed(() => props.clearable && !props.iconSuffix
    ? "delete"
    : props.iconSuffix);
const showSuffix = computed(() => (props.clearable && Boolean(value.value) && !props.disabled) || Boolean(props.iconSuffix));
const showLimit = computed(() => Number(props.maxlength) > 0 && props.showWordLimit);

function setValue(next: string) {
    value.value = next;
    emit("update:modelValue", next);
}

function onInput(event: Event) {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    if (!isComposition.value) {
        setValue(target.value);
    }
    emit("input", event);
}

function onChange(event: Event) {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    value.value = target.value;
    emit("update:modelValue", target.value);
    emit("change", event);
}

function onFocus(event: FocusEvent) {
    focused.value = true;
    emit("focus", event);
}

function onBlur(event: FocusEvent) {
    focused.value = false;
    emit("blur", event);
}

function onKeyup(event: KeyboardEvent) {
    if (event.key === "Enter") {
        emit("submit", event);
    }
    emit("keyup", event);
}

function onKeydown(event: KeyboardEvent) {
    emit("keydown", event);
}

function onCompositionstart() {
    isComposition.value = true;
}

function onCompositionend(event: Event) {
    isComposition.value = false;
    onInput(event);
}

function onContextmenu(event: MouseEvent) {
    if (props.disabled || !props.showContextMenu) {
        return;
    }
    event.preventDefault();
}

function focus() {
    inputRef.value?.focus();
    textareaRef.value?.focus();
}

function blur() {
    inputRef.value?.blur();
    textareaRef.value?.blur();
}

function clearValue() {
    setValue("");
    focus();
}

function onSuffixClick() {
    if (props.disabled) {
        return;
    }
    if (props.clearable && !props.iconSuffix) {
        clearValue();
    }
    emit("suffixClick");
}

function select() {
    inputRef.value?.select();
}

function setAllSelectionRange() {
    inputRef.value?.setSelectionRange(0, value.value.length);
}

defineExpose({
    focus,
    blur,
    select,
    clearValue,
    setAllSelectionRange,
});

onMounted(() => {
    if (props.autofocus) {
        void nextTick(focus);
    }
});
</script>

<template>
    <div
        class="q-input"
        :class="[
            `size-${size}`,
            focused ? 'is-focus' : '',
            isTextarea ? 'is-textarea' : '',
            disabled ? 'disabled' : '',
        ]"
    >
        <template v-if="!isTextarea">
            <div v-if="prefix" class="q-input-text-prefix">
                <span>{{ prefix }}</span>
            </div>
            <input
                ref="inputRef"
                :value="value"
                spellcheck="false"
                :disabled="disabled"
                :readonly="readonly"
                :type="type"
                :placeholder="placeholder"
                :maxlength="maxlength"
                :tabindex="inputTabindex"
                @keyup="onKeyup"
                @keydown="onKeydown"
                @compositionstart="onCompositionstart"
                @compositionend="onCompositionend"
                @input="onInput"
                @change="onChange"
                @focus="onFocus"
                @blur="onBlur"
                @contextmenu="onContextmenu"
            >
            <div
                v-if="showSuffix"
                class="q-input-icon suffix"
                @click="onSuffixClick"
            >
                <QIcon :name="suffixIcon" size="18" />
            </div>
            <div v-if="showLimit" class="word-limit">
                {{ wordCount }}/{{ maxlength }}
            </div>
            <slot name="suffix" />
        </template>
        <template v-else>
            <textarea
                ref="textareaRef"
                :value="value"
                spellcheck="false"
                :disabled="disabled"
                :readonly="readonly"
                :placeholder="placeholder"
                :maxlength="maxlength"
                :rows="rows"
                :tabindex="inputTabindex"
                @keyup="onKeyup"
                @keydown="onKeydown"
                @compositionstart="onCompositionstart"
                @compositionend="onCompositionend"
                @input="onInput"
                @change="onChange"
                @focus="onFocus"
                @blur="onBlur"
                @contextmenu="onContextmenu"
            />
            <div class="word-limit">{{ wordCount }}/{{ maxlength }}</div>
        </template>
    </div>
</template>

<style scoped>
.q-input {
    align-items: center;
    border: 1px solid transparent;
    border-radius: 8px;
    box-sizing: border-box;
    color: var(--text_secondary);
    display: inline-flex;
    position: relative;
    width: 100%;
}

.q-input.disabled {
    opacity: 0.5;
}

.q-input.is-focus {
    border-color: var(--brand_standard);
}

.q-input:not(.is-textarea) {
    background-color: var(--fill_standard_secondary);
}

.q-input:not(.is-textarea).size-large {
    padding: 11px 15px;
}

.q-input:not(.is-textarea).size-default {
    padding: 9px 11px;
}

.q-input:not(.is-textarea).size-small {
    border-radius: 4px;
    padding: 6px 10px;
}

.q-input input,
.q-input textarea {
    appearance: none;
    background-color: transparent;
    border: none;
    box-sizing: border-box;
    color: var(--text_primary);
    flex: 1;
    font-size: 14px;
    height: fit-content;
    outline: none;
    resize: none;
    width: 100%;
}

.q-input input {
    line-height: 18px;
}

.q-input-icon {
    align-items: center;
    display: flex;
}

.q-input-icon.prefix {
    margin-right: 10px;
}

.q-input-icon.suffix {
    margin-left: 10px;
}

.q-input-text-prefix {
    color: var(--text_primary);
    font-size: 14px;
    margin-right: 5px;
    margin-top: -1px;
}

.q-input .word-limit {
    color: var(--text_secondary);
    font-size: var(--font_size_4);
    margin-left: 5px;
    text-align: right;
}

.q-input.is-textarea {
    border-color: var(--border_dark);
    padding: 8px;
}

.q-input.is-textarea.is-focus {
    border-color: var(--brand_standard);
    display: inline-block;
}

.q-input.is-textarea .word-limit {
    margin-left: 0;
}
</style>
