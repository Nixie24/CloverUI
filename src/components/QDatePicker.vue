<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        modelValue?: string;
        placeholder?: string;
        disabled?: boolean;
    }>(),
    {
        modelValue: "",
        placeholder: "选择日期",
        disabled: false,
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: string];
    change: [value: string];
}>();

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
const PANEL_WIDTH = 180;
const PANEL_GAP = 4;

const open = ref(false);
const root = ref<HTMLDivElement>();
const panel = ref<HTMLDivElement>();
const panelStyle = ref<Record<string, string>>({});

const selectedDate = computed(() => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(props.modelValue);
    if (!match) {
        return null;
    }
    return {
        year: Number(match[1]),
        month: Number(match[2]) - 1,
        day: Number(match[3]),
    };
});

const viewYear = ref(selectedDate.value?.year ?? new Date().getFullYear());
const viewMonth = ref(selectedDate.value?.month ?? new Date().getMonth());

watch(selectedDate, value => {
    if (value) {
        viewYear.value = value.year;
        viewMonth.value = value.month;
    }
});

const cells = computed(() => {
    const firstWeekday = new Date(viewYear.value, viewMonth.value, 1).getDay();
    const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
    const result: (number | null)[] = Array.from<number | null>({ length: firstWeekday }).fill(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
        result.push(day);
    }
    while (result.length % 7 !== 0) {
        result.push(null);
    }
    return result;
});

function pad(value: number) {
    return String(value).padStart(2, "0");
}

function isSelected(day: number | null) {
    const current = selectedDate.value;
    return Boolean(
        day
        && current
        && current.year === viewYear.value
        && current.month === viewMonth.value
        && current.day === day,
    );
}

function updatePanelPosition() {
    if (!root.value) {
        return;
    }
    const rect = root.value.getBoundingClientRect();
    const height = panel.value?.offsetHeight ?? 0;
    const maxLeft = window.innerWidth - PANEL_WIDTH - 8;
    const left = Math.max(8, Math.min(rect.left, maxLeft));
    const below = rect.bottom + PANEL_GAP;
    const top = height && below + height > window.innerHeight - 8
        ? Math.max(8, rect.top - height - PANEL_GAP)
        : below;
    panelStyle.value = { left: `${left}px`, top: `${top}px` };
}

function addGlobalListeners() {
    document.addEventListener("click", onDocumentClick, true);
    document.addEventListener("keydown", onKeydown, true);
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);
}

function removeGlobalListeners() {
    document.removeEventListener("click", onDocumentClick, true);
    document.removeEventListener("keydown", onKeydown, true);
    window.removeEventListener("resize", updatePanelPosition);
    window.removeEventListener("scroll", updatePanelPosition, true);
}

function toggle() {
    if (props.disabled) {
        return;
    }
    if (open.value) {
        close();
        return;
    }
    open.value = true;
    updatePanelPosition();
    addGlobalListeners();
    nextTick(updatePanelPosition);
}

function onDocumentClick(event: MouseEvent) {
    const path = event.composedPath();
    if (root.value && path.includes(root.value)) {
        return;
    }
    if (panel.value && path.includes(panel.value)) {
        return;
    }
    close();
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
        close();
    }
}

function close() {
    if (!open.value) {
        return;
    }
    open.value = false;
    removeGlobalListeners();
}

function shiftMonth(offset: number) {
    const date = new Date(viewYear.value, viewMonth.value + offset, 1);
    viewYear.value = date.getFullYear();
    viewMonth.value = date.getMonth();
}

function select(day: number) {
    const value = `${viewYear.value}-${pad(viewMonth.value + 1)}-${pad(day)}`;
    emit("update:modelValue", value);
    emit("change", value);
    close();
}

function clear() {
    emit("update:modelValue", "");
    emit("change", "");
}

onBeforeUnmount(removeGlobalListeners);
</script>

<template>
    <div
        ref="root"
        class="q-date-picker"
        :class="{ 'is-disabled': disabled }"
    >
        <div
            class="q-date-picker__inner"
            @click="toggle"
        >
            <span
                v-if="modelValue"
                class="q-date-picker__inner-tag"
            >
                <QIcon
                    class="calendar"
                    name="calendar"
                    size="12"
                />
                {{ modelValue }}
                <QIcon
                    class="delete"
                    name="close"
                    size="12"
                    @click.stop="clear"
                />
            </span>
            <span v-else>{{ placeholder }}</span>
        </div>
        <Teleport to="body">
            <div
                v-if="open"
                ref="panel"
                class="q-date-picker__panel"
                :style="panelStyle"
            >
                <div class="q-date-picker__header">
                    <i
                        class="q-date-picker__arrow q-date-picker__arrow--prev"
                        @click="shiftMonth(-1)"
                    />
                    <span class="q-date-picker__title">{{ viewYear }} 年 {{ viewMonth + 1 }} 月</span>
                    <i
                        class="q-date-picker__arrow q-date-picker__arrow--next"
                        @click="shiftMonth(1)"
                    />
                </div>
                <div class="q-date-picker__weeks">
                    <span
                        v-for="(weekday, index) in WEEKDAYS"
                        :key="weekday"
                        class="q-date-picker__weekday"
                        :class="{ 'is-weekend': index === 0 || index === 6 }"
                    >{{ weekday }}</span>
                </div>
                <div class="q-date-picker__grid">
                    <template
                        v-for="(day, index) in cells"
                        :key="index"
                    >
                        <button
                            v-if="day"
                            type="button"
                            class="q-date-picker__day"
                            :class="{ 'is-selected': isSelected(day) }"
                            @click="select(day)"
                        >
                            {{ day }}
                        </button>
                        <span
                            v-else
                            class="q-date-picker__day is-empty"
                        />
                    </template>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<style scoped>
.q-date-picker {
    display: inline-block;
    font-size: 10px;
    position: relative;
    vertical-align: middle;
}

.q-date-picker__inner {
    align-items: center;
    border: 1px solid var(--border_dark);
    border-radius: 4px;
    box-sizing: border-box;
    color: var(--text_secondary);
    cursor: pointer;
    display: flex;
    height: 24px;
    padding-left: 8px;
    width: 180px;
}

.q-date-picker.is-disabled .q-date-picker__inner {
    cursor: default;
    opacity: 0.6;
}

.q-date-picker__inner-tag {
    align-items: center;
    background-color: var(--fill_standard_secondary);
    border-radius: 2px;
    color: var(--text_primary);
    display: inline-flex;
    font-size: 12px;
    line-height: 18px;
    padding: 0 4px;
}

.q-date-picker__inner-tag .q-icon.calendar {
    margin-right: 2px;
}

.q-date-picker__inner-tag .q-icon.delete {
    color: var(--icon_tertiary);
    margin-left: 2px;
}

.q-date-picker__panel {
    background-color: var(--background_dialogue, var(--bg_top_light));
    border-radius: 0.3em;
    box-shadow: var(--shadow_bg_middle_secondary);
    box-sizing: border-box;
    color: var(--text_primary);
    font-size: 10px;
    height: 19em;
    overflow: hidden;
    position: fixed;
    width: 180px;
    z-index: var(--z-index-popup, 1100);
}

.q-date-picker__header {
    align-items: center;
    display: flex;
    font-size: 1em;
    justify-content: space-between;
    line-height: 1.4em;
    padding: 0.8em 1.1em 0.2em;
}

.q-date-picker__title {
    font-size: 1em;
    white-space: nowrap;
}

.q-date-picker__arrow {
    border-color: transparent transparent transparent var(--icon_secondary);
    border-style: solid;
    border-width: 0.4em 0 0.4em 0.4em;
    cursor: pointer;
    height: 0;
    width: 0;
}

.q-date-picker__arrow--prev {
    transform: rotate(180deg);
}

.q-date-picker__weeks,
.q-date-picker__grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
}

.q-date-picker__weekday {
    color: var(--text_primary);
    font-size: 1em;
    font-weight: 400;
    padding-bottom: 1.2em;
}

.q-date-picker__weekday.is-weekend {
    color: #ff5967;
}

.q-date-picker__day {
    align-items: center;
    background: none;
    border: none;
    border-radius: 0;
    color: inherit;
    cursor: pointer;
    display: flex;
    font-family: inherit;
    font-size: 1em;
    font-weight: 400;
    height: 1.4em;
    justify-content: center;
    margin: 0.3em 0;
    padding: 0;
    width: 100%;
}

.q-date-picker__day:not(.is-empty):hover {
    background-color: rgba(0, 153, 255, 0.2);
}

.q-date-picker__day.is-selected {
    background-color: var(--brand_standard);
    color: var(--text_white);
}

.q-date-picker__day.is-empty {
    cursor: default;
}
</style>
