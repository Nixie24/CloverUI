<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from "vue";
import { MENU_INSTANCE, ROOT_MENU_INSTANCE } from "./context-menu";
import QCheckbox from "./QCheckbox.vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        type?: string;
        icon?: string | Record<string, unknown>;
        disabled?: boolean;
        modelValue?: boolean;
        emitParams?: Record<string, unknown>;
        emitWhenDisabled?: boolean;
        hideOnClick?: boolean;
        showNextIcon?: boolean;
        isSubMenuUi?: boolean;
    }>(),
    {
        type: "normal",
        icon: undefined,
        disabled: false,
        modelValue: undefined,
        emitParams: undefined,
        emitWhenDisabled: false,
        hideOnClick: undefined,
        showNextIcon: false,
        isSubMenuUi: false,
    },
);

const emit = defineEmits<{
    click: [event: MouseEvent, param: { index: number; params?: Record<string, unknown> }];
    "update:modelValue": [value: boolean];
}>();

const getRootMenu = inject(ROOT_MENU_INSTANCE, null);
const getMenu = inject(MENU_INSTANCE, null);

const iconProps = computed<{ name: string; color?: string }>(() => typeof props.icon === "string"
    ? { name: props.icon }
    : {
            name: String(props.icon?.name ?? ""),
            color: props.icon?.color as string | undefined,
        });

if (!props.isSubMenuUi && (props.type !== "normal" || props.icon)) {
    getMenu?.().declareNonNormalItemType();
}

function handleClick(event: MouseEvent) {
    if (props.disabled && !props.emitWhenDisabled) {
        return;
    }
    // bf-menu-item 指令未移植，缺少 role="menuitem"，index 恒为 -1
    emit("click", event, { index: -1, params: props.emitParams });
    if (props.type === "checkbox") {
        emit("update:modelValue", !props.modelValue);
    }
    const shouldHide =
        typeof props.hideOnClick === "boolean"
            ? props.hideOnClick
            : props.type !== "checkbox";
    if (shouldHide) {
        getRootMenu?.().close({ type: "click-item", event });
    }
}

function onMouseenter() {
    getMenu?.().emitter.emit("itemHover");
}

onMounted(() => {
    getMenu?.().handleItemsNumberChange();
});

onBeforeUnmount(() => {
    getMenu?.().handleItemsNumberChange();
});
</script>

<template>
    <a
        class="q-context-menu-item"
        :class="[
            `q-context-menu-item--${type}`,
            { 'q-context-menu-item--show-next-icon': showNextIcon },
        ]"
        tabindex="-1"
        :disabled="disabled || null"
        @click.capture.prevent="handleClick"
        @contextmenu.capture.stop.prevent="handleClick"
        @mouseenter="onMouseenter"
    >
        <div
            v-if="type === 'normal' && icon"
            class="q-context-menu-item__icon q-context-menu-item__head"
        >
            <QIcon v-bind="iconProps" size="16" />
        </div>
        <QCheckbox
            v-if="type === 'checkbox'"
            class="q-context-menu-item__head"
            :model-value="modelValue"
        />
        <span class="q-context-menu-item__text"><slot /></span>
        <div v-if="showNextIcon" class="q-context-menu-item__icon icon_next">
            <QIcon name="Next" size="16" />
        </div>
    </a>
</template>

<style scoped>
.q-context-menu-item {
    align-items: center;
    appearance: none;
    background-color: transparent;
    border-radius: 4px;
    color: var(--text_primary);
    display: flex;
    font-size: 14px;
    font-weight: 400;
    line-height: 20px;
    padding: 4px 12px 4px 8px;
    position: relative;
}

.q-context-menu-item.on,
.q-context-menu-item:hover {
    background-color: var(--overlay_hover);
}

.q-context-menu-item:active {
    background-color: var(--overlay_pressed);
}

.q-context-menu-item[disabled="true"] {
    background-color: transparent !important;
    opacity: 0.3;
}

.q-context-menu-item__head {
    margin-right: 8px;
}

.q-context-menu-item__text {
    flex: 1;
}

.q-context-menu-item__head + .q-context-menu-item__text {
    margin-left: 0 !important;
}

.q-context-menu-item.on .q-context-menu-item__icon:not(.icon_next),
.q-context-menu-item:hover .q-context-menu-item__icon:not(.icon_next) {
    animation-duration: 0.5s;
    animation-name: iconAnimate;
    animation-timing-function: cubic-bezier(0.5, 0, 0.5, 1);
}

.q-context-menu-item__icon {
    height: 16px;
    width: 16px;
}

.q-context-menu-item__icon .q-icon {
    vertical-align: unset;
}

.q-context-menu-item .q-checkbox {
    cursor: default;
}

.q-context-menu-item--show-next-icon {
    padding-right: 0;
}

.q-context-menu__mixed-type > .q-context-menu-item > .q-context-menu-item__text {
    margin-left: 24px;
}

@keyframes iconAnimate {
    0% { transform: scale(1); }
    30% { transform: scale(1.1); }
    60% { transform: scale(0.95); }
    80% { transform: scale(1.02); }
    100% { transform: scale(1); }
}
</style>
