<script setup lang="ts">
import { computed, ref } from "vue";
import QIconAnimate from "./QIconAnimate.vue";

const props = withDefaults(
    defineProps<{
        attach?: string;
        text?: string;
        zIndex?: number;
        showModal?: boolean;
        modalColor?: string;
        iconName?: string;
        opened?: () => void;
        closed?: () => void;
    }>(),
    {
        attach: "body",
        text: "",
        zIndex: 5000,
        showModal: true,
        modalColor: "rgba(0, 0, 0, .3)",
        iconName: "LoadingWhite",
        opened: () => {},
        closed: () => {},
    },
);

const emit = defineEmits<{
    opened: [];
    closed: [];
}>();

const visible = ref(false);

const position = computed<"fixed" | "absolute">(() => props.attach === "body"
    ? "fixed"
    : "absolute");
const loadingBoxStyle = computed(() => ({ position: position.value, zIndex: props.zIndex }));
const modalStyle = computed(
    () => `background: ${props.modalColor}; position: ${position.value}`,
);

function show() {
    visible.value = true;
}

function close() {
    visible.value = false;
}

function onLoadingOpened() {
    props.opened();
    emit("opened");
}

function onLoadingClosed() {
    props.closed();
    emit("closed");
}

defineExpose({ show, close });
</script>

<template>
    <Transition name="fade-outside" @after-enter="onLoadingOpened" @after-leave="onLoadingClosed">
        <div
            v-show="visible"
            class="q-loading"
            :style="loadingBoxStyle"
            @wheel.capture.prevent
        >
            <div v-if="showModal" class="q-loading-modal" :style="modalStyle" />
            <Transition name="fade-inside">
                <div v-show="visible" class="q-loading-main">
                    <slot name="icon">
                        <QIconAnimate :name="iconName" :size="64" />
                    </slot>
                    <div v-if="text" class="text">
                        {{ text }}
                    </div>
                </div>
            </Transition>
        </div>
    </Transition>
</template>

<style scoped>
.q-loading {
    display: flex;
    inset: 0;
    justify-content: center;
}

.q-loading-modal {
    inset: 0;
    position: fixed;
}

.q-loading-main {
    align-items: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
}

.q-loading-main .text {
    color: var(--text_white);
    margin-top: 15px;
}

.fade-outside-enter-active,
.fade-outside-leave-active {
    transition: all 0.25s ease;
}

.fade-outside-enter-from,
.fade-outside-leave-to {
    opacity: 0;
}

.fade-inside-enter-active,
.fade-inside-leave-active {
    transition: all 0.25s ease;
}

.fade-inside-enter-from,
.fade-inside-leave-to {
    opacity: 0;
    transform: translateY(-30px);
}
</style>
