<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import QButton from "./QButton.vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        modelValue?: boolean;
        title?: string;
        content?: string;
        windowTitle?: string;
        width?: number | string;
        attach?: string;
        zIndex?: number;
        showModal?: boolean;
        modalColor?: string;
        clickModalToHide?: boolean;
        closeOnEsc?: boolean;
        showCloseButton?: boolean;
        showFooter?: boolean;
        showAvatar?: boolean;
        showConfirm?: boolean;
        showCancel?: boolean;
        confirmText?: string;
        cancelText?: string;
        confirmTheme?: "primary" | "secondary" | "error";
        cancelTheme?: "primary" | "secondary" | "error";
    }>(),
    {
        modelValue: false,
        title: "",
        content: "",
        windowTitle: "",
        width: 360,
        attach: "body",
        zIndex: undefined,
        showModal: true,
        modalColor: "var(--overlay_mask_standard)",
        clickModalToHide: true,
        closeOnEsc: true,
        showCloseButton: true,
        showFooter: true,
        showAvatar: false,
        showConfirm: false,
        showCancel: false,
        confirmText: "确定",
        cancelText: "取消",
        confirmTheme: "primary",
        cancelTheme: "secondary",
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    opened: [];
    closed: [];
    confirm: [event: MouseEvent];
    cancel: [event: MouseEvent];
    close: [event: Event];
}>();

const visible = ref(props.modelValue);
const innerTitle = ref(props.title);
const innerContent = ref(props.content);

const dialogEl = ref<HTMLDivElement>();
const closeBtn = ref<HTMLButtonElement>();
const confirmBtn = ref<{ $el?: HTMLElement }>();
const cancelBtn = ref<{ $el?: HTMLElement }>();

const showDefaultFooter = computed(
    () => props.showConfirm || props.showCancel,
);

const widthStyle = computed(() => (typeof props.width === "number"
    ? `${props.width}px`
    : props.width));

const rootStyle = computed(() => ({
    zIndex: props.zIndex,
}));

const hasAvatar = computed(() => props.showAvatar);

watch(
    () => props.modelValue,
    value => {
        visible.value = value;
    },
);

watch(
    () => props.title,
    value => {
        innerTitle.value = value;
    },
);

watch(
    () => props.content,
    value => {
        innerContent.value = value;
    },
);

watch(visible, async value => {
    if (value) {
        if (props.closeOnEsc) {
            window.addEventListener("keydown", onKeydown, true);
        }
        await nextTick();
        const target = getDefaultFirstFocusEl() ?? dialogEl.value;
        target?.focus();
        return;
    }
    window.removeEventListener("keydown", onKeydown, true);
});

function close(event?: Event) {
    if (!visible.value) {
        return;
    }
    visible.value = false;
    emit("update:modelValue", false);
    if (event) {
        emit("close", event);
    }
}

function onModalClick(event: MouseEvent) {
    if (props.clickModalToHide) {
        close(event);
    }
}

function onCloseClick(event: Event) {
    close(event);
}

function onConfirmClick(event: MouseEvent) {
    emit("confirm", event);
    close();
}

function onCancelClick(event: MouseEvent) {
    emit("cancel", event);
    close();
}

function onKeydown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !visible.value) {
        return;
    }
    event.stopPropagation();
    close();
}

function onAfterEnter() {
    emit("opened");
}

function onAfterLeave() {
    emit("closed");
}

function show() {
    if (!visible.value) {
        visible.value = true;
        emit("update:modelValue", true);
    }
}

function update(options: { title?: string; content?: string }) {
    if (options.title !== undefined) {
        innerTitle.value = options.title;
    }
    if (options.content !== undefined) {
        innerContent.value = options.content;
    }
}

function getDefaultFirstFocusEl() {
    if (props.showConfirm) {
        return confirmBtn.value?.$el;
    }
    if (props.showCancel) {
        return cancelBtn.value?.$el;
    }
    if (props.showCloseButton) {
        return closeBtn.value;
    }
    return dialogEl.value;
}

function getDialogEl() {
    return dialogEl.value;
}

onMounted(() => {
    if (visible.value && props.closeOnEsc) {
        window.addEventListener("keydown", onKeydown, true);
    }
});

onBeforeUnmount(() => {
    window.removeEventListener("keydown", onKeydown, true);
});

defineExpose({
    show,
    close,
    update,
    getDefaultFirstFocusEl,
    getDialogEl,
});
</script>

<template>
    <Teleport :to="attach">
        <Transition
            name="q-dialog-fade"
            @after-enter="onAfterEnter"
            @after-leave="onAfterLeave"
        >
            <div
                v-if="visible"
                ref="dialogEl"
                class="q-dialog"
                :style="rootStyle"
                tabindex="-1"
                @click.stop
            >
                <div
                    v-if="showModal"
                    class="q-dialog__modal"
                    :style="{ backgroundColor: modalColor }"
                    @click.stop="onModalClick"
                />
                <Transition name="q-dialog-pop">
                    <div
                        v-if="visible"
                        class="q-dialog__main"
                        :style="{ width: widthStyle }"
                    >
                        <div class="q-dialog__header">
                            <div
                                v-if="windowTitle"
                                class="q-dialog__window-title"
                            >
                                {{ windowTitle }}
                            </div>
                            <button
                                v-if="showCloseButton"
                                ref="closeBtn"
                                type="button"
                                class="q-dialog__close"
                                aria-label="关闭"
                                @click.stop="onCloseClick"
                            >
                                <QIcon
                                    name="close"
                                    size="20"
                                    color="var(--icon_primary)"
                                />
                            </button>
                        </div>
                        <div class="q-dialog__body" :class="{ 'has-avatar': hasAvatar }">
                            <div
                                v-if="hasAvatar"
                                class="q-dialog__avatar"
                            >
                                <slot name="avatar" />
                            </div>
                            <div class="q-dialog__text">
                                <div
                                    v-if="innerTitle || $slots.title"
                                    class="q-dialog__title"
                                >
                                    <slot name="title">
                                        {{ innerTitle }}
                                    </slot>
                                </div>
                                <div class="q-dialog__content">
                                    <slot>
                                        {{ innerContent }}
                                    </slot>
                                </div>
                            </div>
                        </div>
                        <div
                            v-if="showFooter && ($slots.footer || showDefaultFooter)"
                            class="q-dialog__footer"
                        >
                            <slot name="footer">
                                <QButton
                                    v-if="showCancel"
                                    ref="cancelBtn"
                                    :theme="cancelTheme"
                                    @click.stop="onCancelClick"
                                >
                                    {{ cancelText }}
                                </QButton>
                                <QButton
                                    v-if="showConfirm"
                                    ref="confirmBtn"
                                    :theme="confirmTheme"
                                    @click.stop="onConfirmClick"
                                >
                                    {{ confirmText }}
                                </QButton>
                            </slot>
                        </div>
                    </div>
                </Transition>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.q-dialog {
    align-items: center;
    display: flex;
    inset: 0;
    justify-content: center;
    padding: 10px;
    position: fixed;
    z-index: var(--z-index-dialog);
}

.q-dialog__modal {
    inset: 0;
    position: absolute;
}

.q-dialog__main {
    background-clip: padding-box;
    background-color: var(--bg_top_light);
    border: var(--border_primary);
    border-radius: 8px;
    box-shadow: var(--shadow_bg_middle_primary);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 20px);
    max-width: calc(100vw - 20px);
    position: relative;
}

.q-dialog__header {
    align-items: center;
    display: flex;
    flex-shrink: 0;
    height: 28px;
    justify-content: flex-end;
    position: relative;
}

.q-dialog__window-title {
    color: var(--text_secondary);
    font-size: 12px;
    left: 50%;
    line-height: 16px;
    max-width: 70%;
    overflow: hidden;
    position: absolute;
    text-overflow: ellipsis;
    transform: translateX(-50%);
    white-space: nowrap;
}

.q-dialog__close {
    align-items: center;
    background: none;
    border: 0;
    border-radius: 2px;
    cursor: pointer;
    display: inline-flex;
    justify-content: center;
    margin-right: 2px;
    padding: 3px;
}

.q-dialog__close:hover {
    background-color: var(--overlay_hover);
}

.q-dialog__body {
    display: flex;
    flex: 1;
    justify-content: center;
    min-height: 0;
    overflow-y: auto;
    padding: 10px 20px;
}

.q-dialog__avatar {
    flex-shrink: 0;
    height: 40px;
    margin-right: 8px;
    width: 40px;
}

.q-dialog__text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
}

.q-dialog__title {
    color: var(--text_primary);
    font-size: 14px;
    font-weight: var(--font-bold);
    line-height: 20px;
    margin-bottom: 8px;
    text-align: left;
    word-break: break-word;
}

.q-dialog__content {
    color: var(--text_primary);
    font-size: 14px;
    line-height: 22px;
    margin-bottom: 10px;
    overflow-wrap: break-word;
    text-align: left;
    word-break: break-word;
}

.q-dialog__footer {
    display: flex;
    flex-shrink: 0;
    gap: 8px;
    justify-content: flex-end;
    padding: 0 20px 20px;
}

.q-dialog-fade-enter-active,
.q-dialog-fade-leave-active,
.q-dialog-pop-enter-active,
.q-dialog-pop-leave-active {
    transition: all 0.25s ease;
}

.q-dialog-fade-enter-from,
.q-dialog-fade-leave-to {
    opacity: 0;
}

.q-dialog-pop-enter-from,
.q-dialog-pop-leave-to {
    opacity: 0;
    transform: translateY(-30px);
}
</style>
