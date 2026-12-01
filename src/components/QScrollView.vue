<script setup lang="ts">
import { computed, onActivated, onBeforeUnmount, onMounted, ref } from "vue";

const props = withDefaults(
    defineProps<{
        mode?: string;
        useLoadMore?: boolean;
        memoryScrollTop?: boolean;
        loadMoreIntersectInit?: IntersectionObserverInit;
    }>(),
    {
        mode: "hover",
        useLoadMore: false,
        memoryScrollTop: false,
        loadMoreIntersectInit: undefined,
    },
);

const emit = defineEmits<{
    "load-more": [];
    scroll: [event: Event];
}>();

const container = ref<HTMLDivElement>();
const loadMorePlaceholder = ref<HTMLDivElement>();

const memoryTop = ref(0);
const showScrollbarActive = ref(false);

let observer: IntersectionObserver | undefined;

const isHideScrollbar = computed(() => props.mode === "hidden");
const isAlwaysShowScrollbar = computed(
    () => props.mode === "always" || props.mode === "active" && showScrollbarActive.value,
);
const isShowScrollbar = computed(() => props.mode === "hover");

function debounce(fn: () => void, wait: number) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    return () => {
        clearTimeout(timer);
        timer = setTimeout(fn, wait);
    };
}

const resetScrollbarActive = debounce(() => {
    showScrollbarActive.value = false;
}, 1000);

const saveScrollTop = debounce(() => {
    if (props.memoryScrollTop) {
        memoryTop.value = container.value?.scrollTop ?? 0;
    }
}, 100);

function handleScroll(event: Event) {
    emit("scroll", event);
    saveScrollTop();
    if (props.mode === "active" && !showScrollbarActive.value) {
        showScrollbarActive.value = true;
        resetScrollbarActive();
    }
}

function scrollTo(options: ScrollToOptions) {
    container.value?.scrollTo(options);
}

function scrollToWithAnimate(options: ScrollToOptions) {
    scrollTo({ ...options, behavior: "smooth" });
}

function getScrollTop() {
    return container.value?.scrollTop || 0;
}

function getScrollHeight() {
    return container.value?.scrollHeight || 0;
}

function getContainerHeight() {
    return container.value?.getBoundingClientRect().height || 0;
}

onMounted(() => {
    const options: IntersectionObserverInit = props.loadMoreIntersectInit
        ? { root: container.value, ...props.loadMoreIntersectInit }
        : {};
    observer = new IntersectionObserver(entries => {
        if (entries[0].intersectionRatio <= 0) {
            return;
        }
        if (props.useLoadMore) {
            emit("load-more");
        }
    }, options);
    if (loadMorePlaceholder.value) {
        observer.observe(loadMorePlaceholder.value);
    }
});

onBeforeUnmount(() => {
    observer?.disconnect();
});

onActivated(() => {
    if (props.memoryScrollTop && container.value) {
        container.value.scrollTop = memoryTop.value;
    }
});

defineExpose({
    handleScroll,
    scrollTo,
    scrollToWithAnimate,
    getScrollTop,
    getScrollHeight,
    getContainerHeight,
});
</script>

<template>
    <div
        ref="container"
        class="q-scroll-view"
        :class="{
            'scroll-view--memory': memoryScrollTop,
            'scroll-view--always-show-scrollbar': isAlwaysShowScrollbar,
            'scroll-view--show-scrollbar': isShowScrollbar,
            'scroll-view--hide-scrollbar': isHideScrollbar,
        }"
        @scroll="handleScroll"
    >
        <slot />
        <div v-show="useLoadMore" ref="loadMorePlaceholder" class="loadmore-placeholder" />
    </div>
</template>

<style scoped>
.q-scroll-view {
    color: var(--nt_icon_secondary_02_2_0_2_alpha);
    flex: 1;
    height: 100%;
    overflow-x: hidden;
    overflow-y: overlay;
    position: relative;
    width: 100%;
}

.q-scroll-view :deep(> *) {
    caret-color: var(--text_primary);
    color: var(--text_primary);
}

.q-scroll-view::-webkit-scrollbar {
    display: block !important;
    width: 8px !important;
}

.q-scroll-view::-webkit-scrollbar-thumb {
    background-clip: padding-box;
    border: 1px solid transparent;
    border-radius: 4px;
    box-shadow: inset 0 0 0 10px;
}

.q-scroll-view:hover::-webkit-scrollbar-thumb {
    background: var(--nt_icon_secondary_02_2_0_2_alpha);
}

.scroll-view--always-show-scrollbar,
.scroll-view--show-scrollbar:hover {
    color: var(--nt_icon_secondary_02_2_70_2_alpha);
}

.scroll-view--hide-scrollbar::-webkit-scrollbar {
    display: none;
}

.loadmore-placeholder {
    height: 16px;
}
</style>
