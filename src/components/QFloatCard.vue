<script setup lang="ts">
import {
    computed,
    nextTick,
    onActivated,
    onBeforeUnmount,
    reactive,
    ref,
    watch,
} from "vue";

type FloatCardDirection =
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right"
    | "top-center"
    | "bottom-center"
    | "center-left"
    | "center-right"
    | "center-center";

type OverflowMode = "transition" | "revert";

interface FloatCardOverflow {
    x?: OverflowMode;
    y?: OverflowMode;
}

interface FloatCardShowPosition {
    x?: number;
    y?: number;
}

interface FloatCardShowConfig {
    direction?: FloatCardDirection;
    xRevertOffset?: number;
    yRevertOffset?: number;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        width?: number;
        height?: number;
        teleportTo?: string | HTMLElement;
        disableTeleport?: boolean;
        draggable?: boolean;
        toggleElement?: () => HTMLElement | undefined;
        hideWhenClickOutside?: boolean | ((event: Event) => boolean);
        hideWhenResize?: boolean;
        hideWhenOutsideScroll?: boolean;
        preventOutsideScroll?: boolean;
        direction?: FloatCardDirection;
        overflow?: FloatCardOverflow;
        margin?: number;
        zIndex?: number | string;
        containerElement?: HTMLElement;
    }>(),
    {
        width: undefined,
        height: undefined,
        teleportTo: "body",
        disableTeleport: false,
        draggable: false,
        toggleElement: undefined,
        hideWhenClickOutside: true,
        hideWhenResize: true,
        hideWhenOutsideScroll: false,
        preventOutsideScroll: true,
        direction: "bottom-right",
        overflow: undefined,
        margin: 8,
        zIndex: undefined,
        containerElement: undefined,
    },
);

const emit = defineEmits<{
    show: [];
    hide: [];
}>();

const el = ref<HTMLDivElement>();
const isShow = ref(false);
const position = reactive({ x: 0, y: 0 });

let size = {
    width: 0,
    height: 0,
    xRevertOffset: 0,
    yRevertOffset: 0,
};

const style = computed(() => ({
    left: `${position.x}px`,
    top: `${position.y}px`,
    width: props.width
        ? `${props.width}px`
        : undefined,
    height: props.height
        ? `${props.height}px`
        : undefined,
    zIndex: props.zIndex,
}));

const outsideActive = computed(
    () => Boolean(props.hideWhenClickOutside) || Boolean(props.toggleElement),
);

function containerElement() {
    return props.containerElement
        ?? (typeof document === "undefined"
            ? undefined
            : document.documentElement);
}

const dragOffset = { offsetX: 0, offsetY: 0 };

function resetPosition() {
    dragOffset.offsetX = 0;
    dragOffset.offsetY = 0;
}

function detachDrag() {
    if (!el.value) {
        return;
    }
    const target = el.value.querySelector<HTMLElement>(".draggable");
    if (target) {
        target.removeEventListener("mousedown", onDragStart);
    }
    else {
        el.value.removeEventListener("mousedown", onDragStart);
    }
}

function attachDrag() {
    if (!el.value) {
        return;
    }
    const target = el.value.querySelector<HTMLElement>(".draggable");
    if (target) {
        target.addEventListener("mousedown", onDragStart);
    }
    else {
        el.value.addEventListener("mousedown", onDragStart);
    }
}

function onDragStart(event: MouseEvent) {
    const startX = event.clientX;
    const startY = event.clientY;

    function onDragMove(moveEvent: MouseEvent) {
        if (!el.value) {
            return;
        }
        const { offsetX, offsetY } = dragOffset;
        const rect = el.value.getBoundingClientRect();
        const minX = -rect.left + offsetX;
        const minY = -rect.top + offsetY;
        const maxX = document.documentElement.clientWidth - rect.left - rect.width + offsetX;
        const maxY = document.documentElement.clientHeight - rect.top - rect.height + offsetY;
        const nextX = Math.min(
            Math.max(offsetX + moveEvent.clientX - startX, minX),
            maxX,
        );
        const nextY = Math.min(
            Math.max(offsetY + moveEvent.clientY - startY, minY),
            maxY,
        );
        dragOffset.offsetX = nextX;
        dragOffset.offsetY = nextY;
        el.value.style.transform = `translate(${nextX}px, ${nextY}px)`;
    }

    function onDragEnd() {
        document.removeEventListener("mousemove", onDragMove);
        document.removeEventListener("mouseup", onDragEnd);
    }

    document.addEventListener("mousemove", onDragMove);
    document.addEventListener("mouseup", onDragEnd);
}

watch(
    () => props.draggable,
    value => {
        void nextTick(() => {
            if (value) {
                attachDrag();
            }
            else {
                detachDrag();
            }
        });
    },
);

function addOutsideListeners() {
    if (!outsideActive.value) {
        return;
    }
    document.addEventListener("click", onDocumentClick, { capture: true });
    document.addEventListener("contextmenu", onDocumentClick, { capture: true });
}

function removeOutsideListeners() {
    document.removeEventListener("click", onDocumentClick, { capture: true });
    document.removeEventListener("contextmenu", onDocumentClick, { capture: true });
}

function onDocumentClick(event: Event) {
    const toggleEl = props.toggleElement?.();
    if (toggleEl && event.composedPath().includes(toggleEl)) {
        event.stopImmediatePropagation();
        event.preventDefault();
        void hide();
        return;
    }
    const hideWhenClickOutside = props.hideWhenClickOutside;
    if (typeof hideWhenClickOutside !== "function") {
        if (hideWhenClickOutside) {
            void hide();
        }
        return;
    }
    if (hideWhenClickOutside(event)) {
        void hide();
    }
}

function onWheel(event: WheelEvent) {
    if (!el.value || event.composedPath().includes(el.value)) {
        return;
    }
    if (props.preventOutsideScroll) {
        event.preventDefault();
    }
    if (props.hideWhenOutsideScroll) {
        void hide();
    }
}

async function hide() {
    isShow.value = false;
    resetPosition();
    removeOutsideListeners();
    window.removeEventListener("resize", hide, { capture: true });
    window.removeEventListener("wheel", onWheel, { capture: true });
    await nextTick();
    emit("hide");
}

async function show(
    { x, y }: FloatCardShowPosition = {},
    {
        direction = props.direction,
        xRevertOffset = 0,
        yRevertOffset = 0,
    }: FloatCardShowConfig = {},
) {
    const container = containerElement();
    const { clientWidth, clientHeight } = container ?? {
        clientWidth: 0,
        clientHeight: 0,
    };
    const centered = x === undefined && y === undefined;
    x = x ?? clientWidth / 2;
    y = y ?? clientHeight / 2;
    const alignLeft = direction.endsWith("-left");
    const alignTop = direction.startsWith("top-");
    const centerX = direction.endsWith("-center");
    const centerY = direction.startsWith("center-");

    size = {
        width: props.width || 0,
        height: props.height || 0,
        xRevertOffset,
        yRevertOffset,
    };
    position.x = 0;
    position.y = 0;
    isShow.value = true;

    if (!(size.width && size.height)) {
        await nextTick();
        if (!el.value) {
            isShow.value = false;
            return;
        }
        const { width, height } = el.value.getBoundingClientRect();
        size.width = width;
        size.height = height;
    }

    position.x = Math.max(x, props.margin);
    position.y = Math.max(y, props.margin);
    if (alignLeft) {
        position.x -= size.width;
    }
    if (alignTop) {
        position.y -= size.height;
    }
    if (centerX || centered) {
        position.x -= size.width / 2;
    }
    if (centerY || centered) {
        position.y -= size.height / 2;
    }

    if (!centered && direction !== "center-center") {
        const { left, right, top, bottom, width, height } = (() => {
            const { x: posX, y: posY } = position;
            const margin = props.margin;
            return {
                left: posX - margin,
                right: posX + size.width + margin,
                top: posY - margin,
                bottom: posY + size.height + margin,
                height: size.height,
                width: size.width,
            };
        })();
        const containerSize = container ?? {
            clientWidth: 0,
            clientHeight: 0,
        };
        const overflowAmount = {
            left: -left,
            right: right - containerSize.clientWidth,
            top: -top,
            bottom: bottom - containerSize.clientHeight,
        };
        const revert = {
            x: props.overflow?.x === "revert",
            y: props.overflow?.y === "revert",
            xOffset: width - size.xRevertOffset,
            yOffset: height - size.yRevertOffset,
        };
        if (overflowAmount.right > 0) {
            if (revert.x && left - revert.xOffset > 0) {
                position.x -= revert.xOffset;
            }
            else {
                position.x -= overflowAmount.right;
            }
        }
        else if (overflowAmount.left > 0) {
            if (revert.x && right + revert.xOffset <= containerSize.clientHeight) {
                position.x += revert.xOffset;
            }
            else {
                position.x += overflowAmount.left;
            }
        }
        if (overflowAmount.bottom > 0) {
            if (revert.y && top - revert.yOffset > 0) {
                position.y -= revert.yOffset;
            }
            else {
                position.y -= overflowAmount.bottom;
            }
        }
        else if (overflowAmount.top > 0) {
            if (revert.y && bottom + revert.yOffset <= containerSize.clientHeight) {
                position.y += revert.yOffset;
            }
            else {
                position.y += overflowAmount.top;
            }
        }
    }

    if (props.hideWhenResize) {
        window.addEventListener("resize", hide, { capture: true });
    }
    if (props.preventOutsideScroll || props.hideWhenOutsideScroll) {
        window.addEventListener("wheel", onWheel, { capture: true, passive: false });
    }
    addOutsideListeners();
    await nextTick();
    emit("show");
}

onActivated(hide);
onBeforeUnmount(hide);

defineExpose({ isShow, position, show, hide });
</script>

<template>
    <Teleport :to="teleportTo" :disabled="disableTeleport">
        <div
            v-if="isShow"
            ref="el"
            v-bind="$attrs"
            class="q-float-card"
            :style="style"
        >
            <slot />
        </div>
    </Teleport>
</template>

<style scoped>
.q-float-card {
    -webkit-app-region: no-drag;
    display: flex;
    position: fixed;
    z-index: var(--z-index-popup, 1100);
}
</style>
