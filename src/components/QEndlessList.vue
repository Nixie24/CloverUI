<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
    defineProps<{
        loadingPrev?: boolean;
        loadingNext?: boolean;
        threshold?: number;
        v2?: boolean;
    }>(),
    {
        loadingPrev: false,
        loadingNext: false,
        threshold: 40,
        v2: false,
    },
);

const emit = defineEmits<{
    "load-prev": [];
    "load-next": [];
}>();

const listRef = ref<HTMLDivElement>();

function onScroll() {
    const element = listRef.value;
    if (!element) {
        return;
    }
    if (!props.loadingPrev && element.scrollTop <= props.threshold) {
        emit("load-prev");
    }
    if (
        !props.loadingNext
        && element.scrollHeight - element.scrollTop - element.clientHeight <= props.threshold
    ) {
        emit("load-next");
    }
}

defineExpose({ listRef });
</script>

<template>
    <div :class="v2 ? 'q-endless-list-wrap-v2' : 'q-endless-list-wrap'">
        <div
            ref="listRef"
            class="q-endless-list"
            @scroll="onScroll"
        >
            <div
                class="q-endless-list-loading"
                :class="{ show: loadingPrev }"
            >
                <slot name="prev-loading" />
            </div>
            <div
                class="q-endless-list-content"
                :class="{
                    'is-loading-prev': loadingPrev,
                    'is-loading-next': loadingNext,
                }"
            >
                <div
                    v-if="$slots.prev"
                    class="anchor-tips"
                >
                    <slot name="prev" />
                </div>
                <slot />
                <div
                    v-if="$slots.next"
                    class="anchor-tips"
                >
                    <slot name="next" />
                </div>
            </div>
            <div
                class="q-endless-list-loading"
                :class="{ show: loadingNext }"
            >
                <slot name="next-loading" />
            </div>
        </div>
    </div>
</template>

<style scoped>
.q-endless-list-wrap,
.q-endless-list-wrap-v2 {
    height: 100%;
    overflow: hidden;
    position: relative;
    width: 100%;
}

.q-endless-list-wrap .q-endless-list,
.q-endless-list-wrap-v2 .q-endless-list {
    height: 100%;
    overflow: scroll;
    padding: 0;
    width: 100%;
    z-index: 10;
}

.q-endless-list-wrap .q-endless-list-loading,
.q-endless-list-wrap-v2 .q-endless-list-loading {
    align-items: center;
    display: none;
    justify-content: center;
    left: 0;
    padding: 10px 0;
    position: absolute;
    right: 0;
    z-index: 5;
}

.q-endless-list-wrap .q-endless-list-loading.show,
.q-endless-list-wrap-v2 .q-endless-list-loading.show {
    display: flex;
}

.q-endless-list-wrap .q-endless-list-loading:last-child,
.q-endless-list-wrap-v2 .q-endless-list-loading:last-child {
    bottom: 0;
}

.q-endless-list-wrap .q-endless-list-content,
.q-endless-list-wrap-v2 .q-endless-list-content {
    position: relative;
    z-index: 10;
}

.q-endless-list-wrap .q-endless-list-content.is-loading-prev,
.q-endless-list-wrap-v2 .q-endless-list-content.is-loading-prev {
    padding: 40px 0 0;
}

.q-endless-list-wrap .q-endless-list-content.is-loading-next,
.q-endless-list-wrap-v2 .q-endless-list-content.is-loading-next {
    padding: 0 0 40px;
}

.q-endless-list-wrap .anchor-tips,
.q-endless-list-wrap-v2 .anchor-tips {
    color: var(--text-secondary-01);
    font-size: 13px;
    padding: 5px;
    text-align: center;
}
</style>
