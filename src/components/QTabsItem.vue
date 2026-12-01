<script setup lang="ts">
import { computed, inject, nextTick, onMounted, ref, watch } from "vue";
import { TABS_KEY } from "./tabs";

const props = withDefaults(
    defineProps<{
        name?: string;
    }>(),
    {
        name: "",
    },
);

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const tabs = inject(TABS_KEY);

const item = ref<HTMLElement>();
const itemWrap = ref<HTMLElement>();

const isActive = computed(() => tabs && tabs.current === props.name
    ? "active"
    : "");

function resetHandleBar() {
    if (!tabs) {
        return;
    }
    const target = tabs.theme === "pill"
        ? itemWrap.value
        : item.value;
    if (!target) {
        return;
    }
    tabs.handleBar(target.offsetWidth ?? 0, target.getBoundingClientRect().left ?? 0);
}

async function handleClick(event: MouseEvent) {
    if (!tabs) {
        return;
    }
    if (!await tabs.done(props.name)) {
        return;
    }
    if (!await tabs.onItemSwitchedLock(props.name)) {
        return;
    }
    tabs.updateCurrent(props.name);
    emit("click", event);
    tabs.handleClick(props.name);
}

watch(isActive, active => {
    if (active) {
        resetHandleBar();
    }
});

onMounted(async () => {
    if (!tabs) {
        return;
    }
    if (!tabs.current) {
        tabs.updateCurrent(props.name);
        tabs.initBar();
    }
    if (isActive.value) {
        await nextTick();
        resetHandleBar();
        tabs.initBar();
    }
});
</script>

<template>
    <span
        v-if="$slots.default"
        ref="itemWrap"
        class="q-tabs-item"
        :class="[isActive]"
        @click="handleClick"
    >
        <span ref="item">
            <slot />
        </span>
    </span>
</template>

<style scoped>
.q-tabs-item {
    color: var(--text_primary);
    display: inline-block;
    font-size: 12px;
    line-height: 16px;
    padding: 8px 20px;
    position: relative;
    text-align: center;
    user-select: none;
    z-index: 2;
}

.q-tabs-item.active {
    color: var(--brand_standard);
    font-weight: var(--font-bold);
}

.q-tabs-item .q-icon {
    display: inline-block;
    vertical-align: top;
}
</style>
