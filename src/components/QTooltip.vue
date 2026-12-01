<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import QFloatCard from "./QFloatCard.vue";

type TooltipPosition = "top" | "left" | "right" | "bottom" | "follow";
type TooltipTrigger = "hover" | "click";
interface TooltipOverflow { x?: "revert"; y?: "revert" }
type TooltipDirection =
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right"
    | "top-center"
    | "bottom-center"
    | "center-left"
    | "center-right"
    | "center-center";

interface ActivatorProps {
    onMouseenter?: (event: MouseEvent) => void;
    onMouseleave?: () => Promise<void>;
    onMousemove?: (event: MouseEvent) => void;
    onClick?: (event: MouseEvent) => void;
    onContextmenu?: () => void;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        modelValue?: boolean;
        disabled?: boolean;
        position?: TooltipPosition;
        revertWhenOverflow?: boolean;
        trigger?: TooltipTrigger;
        allowHover?: boolean;
        delay?: number;
        hideDelay?: number;
        maxWidth?: number | string;
        tipMargin?: number;
        activator?: HTMLElement;
        hideWhenBlur?: boolean;
        width?: number;
        height?: number;
        teleportTo?: string | HTMLElement;
        disableTeleport?: boolean;
        hideWhenClickOutside?: boolean | ((event: Event) => boolean);
        hideWhenResize?: boolean;
        hideWhenOutsideScroll?: boolean;
        preventOutsideScroll?: boolean;
        margin?: number;
        zIndex?: number;
        showWhenEllipsis?: boolean;
        containerElement?: HTMLElement;
    }>(),
    {
        modelValue: false,
        disabled: false,
        position: "top",
        revertWhenOverflow: undefined,
        trigger: "hover",
        allowHover: false,
        delay: 200,
        hideDelay: 0,
        maxWidth: undefined,
        tipMargin: undefined,
        activator: undefined,
        hideWhenBlur: false,
        width: undefined,
        height: undefined,
        teleportTo: "body",
        disableTeleport: false,
        hideWhenClickOutside: true,
        hideWhenResize: true,
        hideWhenOutsideScroll: true,
        preventOutsideScroll: false,
        margin: 8,
        zIndex: undefined,
        showWhenEllipsis: false,
        containerElement: () => document.documentElement,
    },
);

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
}>();

const floatCardRef = ref<InstanceType<typeof QFloatCard>>();
const showInner = ref(props.modelValue && !props.disabled);

// 组件内部自己维护开关，父组件不绑定 v-model 时也能正常显示
const model = ref(props.modelValue);

watch(
    () => props.modelValue,
    value => {
        model.value = value;
    },
);

watch(model, value => {
    emit("update:modelValue", value);
});

const active = computed(() => model.value && !props.disabled);
const gap = computed(() => props.tipMargin ?? (props.position === "follow"
    ? 18
    : 4));
const fillGap = computed(
    () => props.allowHover && props.position !== "follow",
);
const maxWidthStyle = computed(() => {
    const value = props.maxWidth;
    if (typeof value === "number") {
        return `${value}px`;
    }
    if (typeof value !== "string") {
        return undefined;
    }
    // 模板里写 max-width="240" 会被当成字符串，纯数字要补单位，
    // 否则 var(--max-width) 代入后整条 max-width 声明失效
    return /^\d+(?:\.\d+)?$/.test(value)
        ? `${value}px`
        : value;
});
const overflow = computed<TooltipOverflow | undefined>(() => {
    if (props.position === "follow" && props.revertWhenOverflow !== false) {
        return { y: "revert" };
    }
    if (props.revertWhenOverflow) {
        switch (props.position) {
            case "top":
            case "bottom":
                return { y: "revert" };
            case "left":
            case "right":
                return { x: "revert" };
            default:
        }
    }
    return void 0;
});

let activatorEl = props.activator;
let followPosition = { x: 0, y: 0 };
let timer: ReturnType<typeof setTimeout> | null = null;
let isCardHovered = false;
let isActivatorHovered = false;

function wait(ms: number) {
    return new Promise<void>(resolve => {
        setTimeout(resolve, ms);
    });
}

function setActivator(event: MouseEvent) {
    const currentTarget = event.currentTarget;
    if (currentTarget instanceof HTMLElement) {
        activatorEl = currentTarget;
    }
}

function clearActivator() {
    if (!props.activator) {
        activatorEl = undefined;
    }
}

function hasEllipsis(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) {
        return false;
    }
    const { scrollWidth, clientWidth, scrollHeight, clientHeight } = target;
    return scrollWidth > clientWidth || scrollHeight > clientHeight;
}

function onCardMouseenter() {
    isCardHovered = true;
}

async function onCardMouseleave() {
    isCardHovered = false;
    await wait(props.hideDelay);
    if (model.value && !isActivatorHovered) {
        model.value = false;
    }
}

function onHide() {
    model.value = false;
    if (timer) {
        clearTimeout(timer);
    }
}

const activatorProps = computed<ActivatorProps>(() => {
    switch (props.trigger) {
        case "hover":
            return {
                onMouseenter: event => {
                    if (props.showWhenEllipsis && !hasEllipsis(event.target)) {
                        return;
                    }
                    if (props.position === "follow") {
                        followPosition = { x: event.x, y: event.y };
                    }
                    isActivatorHovered = true;
                    if (!model.value) {
                        setActivator(event);
                        model.value = true;
                    }
                },
                onMouseleave: async () => {
                    isActivatorHovered = false;
                    await wait(props.hideDelay);
                    if (model.value && !isCardHovered) {
                        model.value = false;
                    }
                },
                onMousemove: event => {
                    if (props.position === "follow") {
                        followPosition = { x: event.x, y: event.y };
                    }
                },
                onClick: () => {
                    if (props.hideWhenClickOutside) {
                        onHide();
                    }
                },
                onContextmenu: () => {
                    if (props.hideWhenClickOutside) {
                        onHide();
                    }
                },
            };
        case "click":
            return {
                onClick: event => {
                    setActivator(event);
                    model.value = !model.value;
                },
            };
        default:
            return {};
    }
});

function getShowArgs(rect: DOMRect): [
    { x: number; y: number },
    {
        direction: TooltipDirection;
        xRevertOffset?: number;
        yRevertOffset?: number;
    },
] {
    switch (props.position) {
        case "top":
            return [
                { x: rect.left + rect.width / 2, y: rect.top - gap.value },
                {
                    direction: "top-center",
                    yRevertOffset: -(rect.height + gap.value * 2),
                },
            ];
        case "bottom":
            return [
                { x: rect.left + rect.width / 2, y: rect.bottom + gap.value },
                {
                    direction: "bottom-center",
                    yRevertOffset: -(rect.height + gap.value * 2),
                },
            ];
        case "left":
            return [
                { x: rect.left - gap.value, y: rect.top + rect.height / 2 },
                {
                    direction: "center-left",
                    xRevertOffset: -(rect.width + gap.value * 2),
                },
            ];
        case "right":
            return [
                { x: rect.right + gap.value, y: rect.top + rect.height / 2 },
                {
                    direction: "center-right",
                    xRevertOffset: -(rect.width + gap.value * 2),
                },
            ];
        case "follow":
            return [
                { x: followPosition.x, y: followPosition.y + gap.value },
                { direction: "bottom-right", yRevertOffset: gap.value * -2 },
            ];
        default:
            return [
                { x: 0, y: 0 },
                { direction: "top-center" },
            ];
    }
}

watch(active, value => {
    if (value) {
        if (timer) {
            clearTimeout(timer);
        }
        timer = setTimeout(() => {
            showInner.value = true;
            timer = null;
        }, props.delay);
    }
    else {
        if (timer) {
            clearTimeout(timer);
        }
        showInner.value = false;
        clearActivator();
    }
});

watch(
    () => props.activator,
    value => {
        activatorEl = value;
    },
);

watch(showInner, value => {
    const card = floatCardRef.value;
    if (!card) {
        return;
    }
    if (!value) {
        if (card.isShow) {
            void card.hide();
        }
        return;
    }
    if (!activatorEl) {
        return;
    }
    const rect = activatorEl.getBoundingClientRect();
    const [position, config] = getShowArgs(rect);
    void card.show(position, config);
    clearActivator();
});

function onWindowBlur() {
    if (model.value) {
        model.value = false;
    }
}

onMounted(() => {
    if (props.hideWhenBlur) {
        window.addEventListener("blur", onWindowBlur, { capture: true });
    }
});

onBeforeUnmount(() => {
    activatorEl = undefined;
    window.removeEventListener("blur", onWindowBlur, { capture: true });
});

defineExpose({
    floatCardRef,
    getActivatorProps: () => activatorProps.value,
});
</script>

<template>
    <slot name="activator" :is-active="showInner" :props="activatorProps" />
    <QFloatCard
        ref="floatCardRef"
        v-bind="$attrs"
        class="q-tooltip"
        :width="width"
        :height="height"
        :teleport-to="teleportTo"
        :disable-teleport="disableTeleport"
        :hide-when-click-outside="hideWhenClickOutside"
        :hide-when-resize="hideWhenResize"
        :hide-when-outside-scroll="hideWhenOutsideScroll"
        :prevent-outside-scroll="preventOutsideScroll"
        :overflow="overflow"
        :margin="margin"
        :z-index="zIndex ?? 'var(--z-index-tooltip, 900)'"
        :container-element="containerElement"
        :style="{
            '--max-width': maxWidthStyle,
            '--gap-length': fillGap ? `${gap + 2}px` : undefined,
        }"
        @hide="onHide"
        @mouseenter="onCardMouseenter"
        @mouseleave="onCardMouseleave"
    >
        <div
            class="q-tooltip__content"
            :class="[
                `q-tooltip--pos-${position}`,
                {
                    'q-tooltip--fill-gap': fillGap,
                    'q-tooltip--with-max-width': maxWidthStyle,
                },
            ]"
        >
            <slot :is-active="showInner" />
        </div>
    </QFloatCard>
</template>

<style scoped>
/* QFloatCard 的根节点是 Teleport，父组件的 scope id 传不到卡片本身，
   所以视觉样式必须落在卡片内由本组件渲染的内容节点上 */
.q-tooltip__content {
    background-clip: padding-box;
    background-color: var(--bg_top_standard, var(--bg_top_light));
    border: var(--border_secondary, none);
    border-radius: 4px;
    box-shadow: var(--shadow_bg_top, var(--shadow_bg_middle_secondary));
    box-sizing: border-box;
    color: var(--text_primary_light, var(--text_primary));
    display: block;
    font-size: var(--font_size_2, 12px);
    font-weight: 400;
    line-height: var(--line_height_2, 16px);
    padding: 4px 6px;
    position: relative;
    text-align: center;
    user-select: none;
    white-space: nowrap;
    width: fit-content;
}

.q-tooltip--with-max-width {
    max-width: var(--max-width);
    white-space: normal;
    word-break: break-word;
}

.q-tooltip--fill-gap:before {
    content: "";
    position: absolute;
}

.q-tooltip--pos-top.q-tooltip--fill-gap:before {
    bottom: calc(1px - var(--gap-length));
    height: var(--gap-length);
    left: 0;
    right: 0;
}

.q-tooltip--pos-bottom.q-tooltip--fill-gap:before {
    height: var(--gap-length);
    left: 0;
    right: 0;
    top: calc(1px - var(--gap-length));
}

.q-tooltip--pos-left.q-tooltip--fill-gap:before {
    bottom: 0;
    right: calc(1px - var(--gap-length));
    top: 0;
    width: var(--gap-length);
}

.q-tooltip--pos-right.q-tooltip--fill-gap:before {
    bottom: 0;
    left: calc(1px - var(--gap-length));
    top: 0;
    width: var(--gap-length);
}
</style>
