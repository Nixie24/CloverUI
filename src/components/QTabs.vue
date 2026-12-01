<script setup lang="ts">
import { nextTick, provide, ref, useCssVars, watch } from "vue";
import { TABS_KEY, type TabsContext } from "./tabs";

const props = withDefaults(
    defineProps<{
        defaultIndex?: string;
        done?: (name: string) => boolean | Promise<boolean>;
        onItemSwitchedLock?: (name: string) => boolean | Promise<boolean>;
        theme?: string;
    }>(),
    {
        defaultIndex: "",
        done: () => true,
        onItemSwitchedLock: () => true,
        theme: "default",
    },
);

const emit = defineEmits<{
    tab: [name: string];
}>();

const root = ref<HTMLElement>();
const current = ref("");
const barWidth = ref("");
const offset = ref("0px");
const barVisibility = ref("hidden");
const hasBarTransition = ref(false);

watch(
    () => props.defaultIndex,
    value => {
        current.value = value;
    },
    { immediate: true },
);

function updateCurrent(name: string) {
    current.value = name;
}

async function initBar() {
    barVisibility.value = "visible";
    await nextTick();
    hasBarTransition.value = true;
}

function handleBar(width: number, left: number) {
    barWidth.value = `${width}px`;
    let x = left - (root.value?.getBoundingClientRect().left ?? 0);
    if (props.theme === "pill") {
        x -= 4;
    }
    offset.value = `${x > 0
        ? x
        : 0}px`;
}

function handleClick(name: string) {
    emit("tab", name);
}

provide(TABS_KEY, {
    get current() {
        return current.value;
    },
    get theme() {
        return props.theme;
    },
    done: (name: string) => props.done(name),
    onItemSwitchedLock: (name: string) => props.onItemSwitchedLock(name),
    updateCurrent,
    initBar,
    handleBar,
    handleClick,
} satisfies TabsContext);

useCssVars(() => ({
    "6a7fb558": barWidth.value,
    "41b479b8": offset.value,
    d0167280: barVisibility.value,
}));
</script>

<template>
    <div
        ref="root"
        class="q-tabs"
        :class="[
            hasBarTransition ? 'bar-transition' : '',
            { 'is-pill-style': theme === 'pill', 'is-normal-style': theme !== 'pill' },
        ]"
    >
        <slot />
    </div>
</template>

<style scoped>
.q-tabs {
    align-items: center;
    box-sizing: border-box;
    display: flex;
    justify-content: flex-start;
    position: relative;
    white-space: nowrap;
    width: 80vw;
}

.q-tabs:after {
    background: var(--brand_standard);
    bottom: 4px;
    content: "";
    display: block;
    height: 2px;
    position: absolute;
    transform: translate(var(--41b479b8));
    visibility: var(--d0167280);
    width: var(--6a7fb558);
    z-index: 1;
}

.q-tabs.bar-transition:after {
    transition: all 0.25s ease;
}

.q-tabs.is-pill-style {
    background-color: var(--fill_standard_secondary);
    border-radius: 4px;
    padding: 3px 4px;
    width: 100%;
}

.q-tabs.is-pill-style:after {
    background: var(--fill_light_secondary);
    border-radius: 4px;
    bottom: 3px;
    height: calc(100% - 6px);
}
</style>

<style scoped>
.q-tabs.is-pill-style .q-tabs-item {
    flex: 1;
    font-size: var(--font_size_3);
    height: 26px;
    line-height: 26px;
    padding: 0;
}

.q-tabs.is-pill-style .q-tabs-item.active {
    font-weight: 400;
}

.q-tabs.is-normal-style .q-tabs-item span {
    border-radius: 4px;
    padding: 4px;
}

.q-tabs.is-normal-style .q-tabs-item:hover span {
    background-color: var(--overlay_hover);
}
</style>
