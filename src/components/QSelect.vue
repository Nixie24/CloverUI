<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import QIcon from "./QIcon.vue";

export interface SelectOption {
    label: string;
    value: string | number;
    disabled?: boolean;
}

const props = withDefaults(
    defineProps<{
        modelValue?: string | number | null;
        options?: SelectOption[];
        placeholder?: string;
        disabled?: boolean;
        clearable?: boolean;
        size?: "default" | "small";
        teleportTo?: string;
    }>(),
    {
        modelValue: null,
        options: () => [],
        placeholder: "请选择",
        disabled: false,
        clearable: false,
        size: "default",
        teleportTo: "body",
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: string | number | null];
    change: [value: string | number | null];
}>();

const listboxId = `q-select-listbox-${useId()}`;
const root = ref<HTMLDivElement>();
const panel = ref<HTMLDivElement>();
const open = ref(false);
const activeIndex = ref(-1);
const panelStyle = ref<Record<string, string>>({});

const selectedIndex = computed(
    () => props.options.findIndex(option => option.value === props.modelValue),
);
const selectedOption = computed(() => props.options[selectedIndex.value]);
const hasValue = computed(() => props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== "");

function firstEnabledIndex(from: number, step: 1 | -1) {
    const total = props.options.length;
    for (let offset = 0; offset < total; offset += 1) {
        const index = ((from + step * offset) % total + total) % total;
        if (!props.options[index].disabled) {
            return index;
        }
    }
    return -1;
}

function updatePanelPosition() {
    const rect = root.value?.getBoundingClientRect();
    if (!rect) {
        return;
    }
    const gap = 4;
    const maxHeight = 240;
    const spaceBelow = window.innerHeight - rect.bottom - gap;
    const placeAbove = spaceBelow < Math.min(maxHeight, 120) && rect.top > spaceBelow;
    const style: Record<string, string> = {
        left: `${Math.min(rect.left, window.innerWidth - 8 - rect.width)}px`,
        minWidth: `${rect.width}px`,
        position: "fixed",
    };
    if (placeAbove) {
        style.bottom = `${window.innerHeight - rect.top + gap}px`;
        style.maxHeight = `${Math.min(maxHeight, rect.top - gap - 8)}px`;
    }
    else {
        style.top = `${rect.bottom + gap}px`;
        style.maxHeight = `${Math.min(maxHeight, spaceBelow - 8)}px`;
    }
    panelStyle.value = style;
}

function addListeners() {
    document.addEventListener("click", onDocumentClick, true);
    window.addEventListener("scroll", updatePanelPosition, true);
    window.addEventListener("resize", updatePanelPosition);
}

function removeListeners() {
    document.removeEventListener("click", onDocumentClick, true);
    window.removeEventListener("scroll", updatePanelPosition, true);
    window.removeEventListener("resize", updatePanelPosition);
}

function onDocumentClick(event: MouseEvent) {
    const path = event.composedPath();
    if ((root.value && path.includes(root.value)) || (panel.value && path.includes(panel.value))) {
        return;
    }
    close();
}

async function openPanel() {
    if (props.disabled || open.value) {
        return;
    }
    activeIndex.value = selectedIndex.value >= 0
        ? selectedIndex.value
        : firstEnabledIndex(0, 1);
    open.value = true;
    updatePanelPosition();
    addListeners();
    await nextTick();
    panel.value?.querySelector<HTMLElement>(".is-active")?.scrollIntoView({ block: "nearest" });
}

function close() {
    if (!open.value) {
        return;
    }
    open.value = false;
    removeListeners();
}

function toggle() {
    if (open.value) {
        close();
    }
    else {
        void openPanel();
    }
}

function select(option: SelectOption) {
    if (option.disabled) {
        return;
    }
    if (option.value !== props.modelValue) {
        emit("update:modelValue", option.value);
        emit("change", option.value);
    }
    close();
    root.value?.focus();
}

function clear() {
    emit("update:modelValue", null);
    emit("change", null);
}

function moveActive(step: 1 | -1) {
    if (!open.value) {
        void openPanel();
        return;
    }
    const next = firstEnabledIndex(activeIndex.value + step, step);
    if (next >= 0) {
        activeIndex.value = next;
        void nextTick(() => {
            panel.value?.querySelector<HTMLElement>(".is-active")?.scrollIntoView({ block: "nearest" });
        });
    }
}

function onKeydown(event: KeyboardEvent) {
    switch (event.key) {
        case "Enter":
        case " ":
            event.preventDefault();
            if (open.value && activeIndex.value >= 0) {
                select(props.options[activeIndex.value]);
            }
            else {
                toggle();
            }
            break;
        case "ArrowDown":
            event.preventDefault();
            moveActive(1);
            break;
        case "ArrowUp":
            event.preventDefault();
            moveActive(-1);
            break;
        case "Escape":
            if (open.value) {
                event.preventDefault();
                close();
            }
            break;
        case "Tab":
            close();
            break;
        default:
    }
}

watch(() => props.disabled, value => {
    if (value) {
        close();
    }
});

onBeforeUnmount(removeListeners);
</script>

<template>
    <div
        ref="root"
        class="q-select"
        :class="[`q-select--${size}`, { 'is-disabled': disabled, 'is-open': open }]"
        role="combobox"
        :aria-expanded="open"
        :aria-controls="listboxId"
        :aria-disabled="disabled"
        :tabindex="disabled ? -1 : 0"
        @click="toggle"
        @keydown="onKeydown"
    >
        <span
            class="q-select__value"
            :class="{ 'is-placeholder': !selectedOption }"
        >{{ selectedOption?.label ?? placeholder }}</span>
        <span
            v-if="clearable && hasValue && !disabled"
            class="q-select__clear"
            @click.stop="clear"
        >
            <QIcon
                name="close"
                color="var(--icon_secondary)"
                size="12"
            />
        </span>
        <span class="q-select__arrow">
            <QIcon
                name="arrow_down"
                color="var(--icon_secondary)"
                size="16"
            />
        </span>
        <Teleport :to="teleportTo">
            <div
                v-if="open"
                ref="panel"
                class="q-select__panel"
                :style="panelStyle"
            >
                <div
                    :id="listboxId"
                    class="q-select__list"
                    role="listbox"
                >
                    <div
                        v-for="(option, index) in options"
                        :key="option.value"
                        class="q-select__option"
                        :class="{
                            'is-active': index === activeIndex,
                            'is-disabled': option.disabled,
                            'is-selected': option.value === modelValue,
                        }"
                        role="option"
                        :aria-selected="option.value === modelValue"
                        :aria-disabled="option.disabled"
                        @click.stop="select(option)"
                        @mousemove="activeIndex = option.disabled ? activeIndex : index"
                    >
                        <span class="q-select__option-text">{{ option.label }}</span>
                        <QIcon
                            v-if="option.value === modelValue"
                            name="check"
                            class="q-select__option-check"
                            size="16"
                        />
                    </div>
                    <div
                        v-if="options.length === 0"
                        class="q-select__empty"
                    >
                        暂无选项
                    </div>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<style scoped>
.q-select {
    align-items: center;
    background-color: var(--bg_bottom_light, var(--fill_light_primary, var(--bg_top_light)));
    border: 1px solid transparent;
    border-radius: 4px;
    box-sizing: border-box;
    color: var(--text_primary);
    cursor: pointer;
    display: inline-flex;
    font-size: 14px;
    height: 30px;
    line-height: 16px;
    min-width: 100px;
    padding: 0 8px;
    position: relative;
    user-select: none;
    width: 100%;
}

.q-select--small {
    font-size: 12px;
    height: 28px;
}

.q-select:hover {
    background-color: var(--overlay_active);
}

.q-select.is-open,
.q-select.is-open:hover {
    border-color: var(--brand_standard);
}

.q-select.is-disabled {
    cursor: default;
    opacity: 0.5;
}

.q-select__value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.q-select__value.is-placeholder {
    color: var(--text_secondary);
}

.q-select__clear {
    align-items: center;
    border-radius: 50%;
    display: none;
    flex-shrink: 0;
    height: 16px;
    justify-content: center;
    margin-right: 2px;
    width: 16px;
}

.q-select__clear:hover {
    background-color: var(--overlay_hover);
}

.q-select:hover .q-select__clear {
    display: inline-flex;
}

.q-select__arrow {
    align-items: center;
    display: inline-flex;
    flex-shrink: 0;
    justify-content: center;
    transition: transform 0.2s ease;
}

.q-select.is-open .q-select__arrow {
    transform: rotate(180deg);
}

.q-select__panel {
    background-color: var(--bg_top_light);
    border: 1px solid var(--border_primary);
    border-radius: 4px;
    box-shadow: var(--shadow_bg_middle_secondary);
    box-sizing: border-box;
    overflow: hidden;
    padding: 4px 6px;
    z-index: var(--z-index-popup, 1100);
}

.q-select__list {
    max-height: inherit;
    overflow-y: auto;
}

.q-select__option {
    align-items: center;
    border-radius: 4px;
    color: var(--text_primary);
    cursor: pointer;
    display: flex;
    font-size: 14px;
    line-height: 16px;
    margin: 2px 0;
    padding: 6px 10px;
}

.q-select__option.is-active {
    background-color: var(--overlay_hover);
}

.q-select__option.is-selected {
    color: var(--brand_standard);
}

.q-select__option.is-disabled {
    cursor: default;
    opacity: 0.3;
}

.q-select__option-text {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.q-select__option-check {
    flex-shrink: 0;
    margin-left: 8px;
}

.q-select__empty {
    color: var(--text_secondary);
    font-size: 12px;
    padding: 8px 10px;
    text-align: center;
}
</style>
