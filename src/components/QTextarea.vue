<script setup lang="ts">
import { onMounted, ref } from "vue";

const props = withDefaults(
    defineProps<{
        placeholder?: string;
        maxlength?: number;
        modelValue?: string;
        showTextLength?: boolean;
        inputHeight?: string;
        showContextmenu?: boolean;
    }>(),
    {
        placeholder: "",
        maxlength: 60,
        modelValue: "",
        showTextLength: false,
        inputHeight: "68px",
        showContextmenu: true,
    },
);

const emit = defineEmits<{
    change: [value: string];
    "update:modelValue": [value: string];
    blur: [event: FocusEvent];
    focus: [event: FocusEvent];
    contextmenu: [event: MouseEvent];
}>();

const textareaRef = ref<HTMLTextAreaElement>();
const textLength = ref(0);

function change(value: string) {
    emit("change", value);
    emit("update:modelValue", value);
}

function changeValue(value: string) {
    textLength.value = value.length;
    if (textareaRef.value) {
        textareaRef.value.value = value;
    }
    change(value);
}

function onValueChange(event: Event) {
    const value = (event.target as HTMLTextAreaElement).value;
    textLength.value = value.length;
    change(value);
}

function onFocus(event: FocusEvent) {
    emit("focus", event);
}

function onBlur(event: FocusEvent) {
    emit("blur", event);
}

function onContextmenu(event: MouseEvent) {
    if (props.showContextmenu) {
        emit("contextmenu", event);
    }
}

function focus() {
    textareaRef.value?.focus();
}

onMounted(() => {
    textLength.value = props.modelValue.length;
});

defineExpose({ focus, changeValue });
</script>

<template>
    <div class="q-textarea" :style="{ '--input-height': inputHeight }">
        <textarea
            ref="textareaRef"
            class="q-textarea__inner"
            :spellcheck="false"
            style="color: var(--text_primary, inherit)"
            :value="modelValue"
            :placeholder="placeholder"
            type="text"
            :draggable="false"
            :maxlength="maxlength"
            @click.stop
            @input="onValueChange"
            @blur="onBlur"
            @focus="onFocus"
            @contextmenu.prevent="onContextmenu"
        />
        <span v-if="showTextLength" class="q-textarea__count">
            {{ textLength }}/{{ maxlength }}
        </span>
    </div>
</template>

<style scoped>
.q-textarea {
    background: var(--bg_bottom_light);
    border-radius: 4px;
    box-sizing: border-box;
    height: var(--input-height);
    position: relative;
    width: 100%;
}

.q-textarea .q-textarea__inner {
    border: 1px solid transparent;
    box-sizing: border-box;
    color: var(--text_primary);
    font-family: inherit;
    font-size: 14px;
    height: 100%;
    line-height: 16px;
    padding: 8px;
    resize: none;
    width: 100%;
}

.q-textarea .q-textarea__inner:focus {
    border: 1px solid var(--text-brand);
    border-radius: 4px;
    caret-color: var(--text-brand);
}

.q-textarea .q-textarea__inner::-webkit-input-placeholder {
    color: var(--text_secondary);
    font-size: 12px;
}

.q-textarea__count {
    bottom: 6px;
    color: var(--text_secondary);
    font-size: 12px;
    position: absolute;
    right: 8px;
}
</style>
