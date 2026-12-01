<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        title?: string;
        id?: string;
        iconLocation?: number;
        hideIcon?: boolean;
        defaultOpen?: string[];
        defaultOpenAnimation?: boolean;
        canCollapse?: boolean;
    }>(),
    {
        title: "",
        id: "",
        iconLocation: 0,
        hideIcon: false,
        defaultOpen: () => [],
        defaultOpenAnimation: true,
        canCollapse: true,
    },
);

const emit = defineEmits<{
    unfold: [el?: HTMLElement];
    "unfold-end": [el?: HTMLElement];
    "fold-end": [el?: HTMLElement];
}>();

const slots = defineSlots<{
    default?: () => unknown;
    title?: () => unknown;
}>();

const el = ref<HTMLDivElement>();
const content = ref<HTMLDivElement>();

const isActive = ref(false);
const showContent = ref(false);
const disableTransition = ref(false);
const height = ref(0);
const contentOverflow = ref("hidden");
const duration = ref(300);

let observer: ResizeObserver | undefined;

const hasTitleSlot = computed(() => Boolean(slots.title));
const iconLocationIsRight = computed(() => props.iconLocation === 1);

const contentStyle = computed(() => ({
    "--contentOverflow": contentOverflow.value,
    "--contentTransitionDuration": `${duration.value}ms`,
    "--contentHeight": `${height.value}px`,
}));

function toggleCollapse(initial = false) {
    if (isActive.value) {
        fold();
    }
    else {
        if (!props.defaultOpenAnimation && initial) {
            disableTransition.value = true;
        }
        unfold();
    }
    isActive.value = !isActive.value;
}

async function unfold() {
    showContent.value = true;
    await nextTick();
    if (content.value) {
        observer?.observe(content.value);
    }
    emit("unfold", el.value);
}

function fold() {
    observer?.disconnect();
    contentOverflow.value = "hidden";
    duration.value = 300;
    return el.value;
}

function isElNotDisplay(element: HTMLElement) {
    return element.offsetParent === null;
}

async function setHeight() {
    const offsetHeight = content.value?.offsetHeight || 0;
    if (!content.value || isElNotDisplay(content.value) || offsetHeight === height.value) {
        return;
    }
    height.value = offsetHeight;
    if (disableTransition.value && offsetHeight) {
        await nextTick();
        disableTransition.value = false;
        transitionEnd();
    }
}

function onObserve() {
    void setHeight();
}

function transitionEnd() {
    if (isActive.value && content.value) {
        contentOverflow.value = "visible";
        duration.value = 0;
        emit("unfold-end", el.value);
    }
    if (!isActive.value) {
        showContent.value = false;
        emit("fold-end", el.value);
    }
}

onMounted(() => {
    if (!(props.defaultOpen.includes(props.id) && props.canCollapse)) {
        toggleCollapse(true);
    }
    observer = new ResizeObserver(onObserve);
});

onBeforeUnmount(() => {
    observer?.disconnect();
});

defineExpose({ fold, unfold, toggleCollapse });
</script>

<template>
    <div
        ref="el"
        class="q-collapse-item"
        :class="{
            'q-collapse-item--active': isActive,
            'q-collapse-item--disable-transition': disableTransition,
        }"
    >
        <div
            v-if="canCollapse"
            class="q-collapse-item__header"
            @click="toggleCollapse()"
        >
            <div
                v-if="!iconLocationIsRight && !hideIcon"
                class="q-collapse-item__icon"
            >
                <QIcon name="Next" color="var(--icon_primary)" />
            </div>
            <div class="q-collapse-item__title">
                <slot v-if="hasTitleSlot" name="title" />
                <span v-else>{{ title }}</span>
            </div>
            <div
                v-if="iconLocationIsRight && !hideIcon"
                class="q-collapse-item__icon"
            >
                <QIcon name="Next" color="var(--icon_primary)" />
            </div>
        </div>
        <div v-else>
            <div class="q-collapse-item__title">
                <slot v-if="hasTitleSlot" name="title" />
                <span v-else>{{ title }}</span>
            </div>
        </div>
        <div
            class="q-collapse-item__content"
            :style="contentStyle"
            @transitionend="transitionEnd"
        >
            <div ref="content" class="q-collapse-item__content__inner">
                <Transition>
                    <div v-if="showContent">
                        <slot />
                    </div>
                </Transition>
            </div>
        </div>
    </div>
</template>

<style scoped>
.q-collapse-item {
    font-size: 14px;
}

.q-collapse-item > .q-collapse-item__header {
    align-items: center;
    display: flex;
    height: 36px;
    z-index: var(--z-index-base-2);
}

.q-collapse-item > .q-collapse-item__header > .q-collapse-item__icon {
    align-items: center;
    display: flex;
    flex-shrink: 0;
    margin-right: 8px;
}

.q-collapse-item > .q-collapse-item__header > .q-collapse-item__icon > .q-icon {
    transition: all 0.3s;
}

.q-collapse-item > .q-collapse-item__header > .q-collapse-item__title {
    flex: 1;
    overflow: hidden;
}

.q-collapse-item > .q-collapse-item__content {
    height: 0;
    opacity: 0;
    overflow: var(--contentOverflow);
    transition:
        height var(--contentTransitionDuration),
        opacity var(--contentTransitionDuration) 0.1s;
}

.q-collapse-item.q-collapse-item--active > .q-collapse-item__content {
    height: var(--contentHeight);
    opacity: 1;
    transition: all var(--contentTransitionDuration);
}

.q-collapse-item.q-collapse-item--active > .q-collapse-item__header > .q-collapse-item__icon > .q-icon {
    transform: rotate(90deg);
}

.q-collapse-item.q-collapse-item--disable-transition > .q-collapse-item__content {
    transition: none !important;
}
</style>
