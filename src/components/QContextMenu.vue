<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref } from "vue";
import {
    type ContextMenuInstance,
    createEmitter,
    MENU_INSTANCE,
    ROOT_MENU_INSTANCE,
} from "./context-menu";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        customClass?: string | Record<string, unknown> | unknown[];
        darkTheme?: boolean;
        closeOnClickOutside?: boolean | ((event: MouseEvent) => boolean);
        toggleElement?: () => HTMLElement | null | undefined;
        closeWhenResize?: boolean;
        closeOnWindowBlur?: boolean;
        preventWheelWhenOpen?: boolean;
        directionX?: string;
        directionY?: string;
        transitionWhenOutX?: boolean;
        revertWhenOutY?: boolean | number;
        teleportTo?: string;
        disabledTeleport?: boolean;
        minMargin?: number;
        zIndex?: number;
        maxHeight?: number | string;
        items?: unknown[];
        needOverlay?: boolean;
        bfParams?: Record<string, unknown> | null;
        disableAutoRefresh?: boolean;
        anchorMode?: boolean;
        closeOnEsc?: boolean;
    }>(),
    {
        customClass: undefined,
        darkTheme: false,
        closeOnClickOutside: true,
        toggleElement: undefined,
        closeWhenResize: true,
        closeOnWindowBlur: true,
        preventWheelWhenOpen: true,
        directionX: undefined,
        directionY: undefined,
        transitionWhenOutX: false,
        revertWhenOutY: false,
        teleportTo: undefined,
        disabledTeleport: false,
        minMargin: 8,
        zIndex: 4000,
        maxHeight: "calc(100vh - 16px)",
        items: () => [],
        needOverlay: true,
        bfParams: null,
        disableAutoRefresh: false,
        anchorMode: false,
        closeOnEsc: true,
    },
);

const emit = defineEmits<{
    open: [];
    close: [param?: unknown];
}>();

const el = ref<HTMLDivElement>();
const isOpen = ref(false);
const isOpened = ref(false);
const mouseInMenu = ref(false);
const hasNonNormalTypeItem = ref(false);
const top = ref(0);
const left = ref(0);
const width = ref(0);
const height = ref(0);
const reverseX = ref(false);
const reverseY = ref(false);
const lastOpenParam = ref<{ x: number; y: number } | null>(null);

const emitter = createEmitter();

const usedTeleportTo = computed(() => props.teleportTo || "body");

const menuClass = computed(() => {
    const classes: (string | Record<string, unknown>)[] = [
        { "q-context-menu__mixed-type": hasNonNormalTypeItem.value },
    ];
    if (props.darkTheme) {
        classes.push("q-theme-tokens-dark");
    }
    if (props.customClass) {
        if (Array.isArray(props.customClass)) {
            classes.push(...(props.customClass as (string | Record<string, unknown>)[]));
        }
        else {
            classes.push(props.customClass);
        }
    }
    return classes;
});

const wrapStyle = computed<Record<string, string | number>>(() => {
    const style: Record<string, string | number> = {
        zIndex: props.zIndex,
        "--q-contextmenu-max-height":
            typeof props.maxHeight === "number"
                ? `${props.maxHeight}px`
                : props.maxHeight,
    };
    if (!props.anchorMode) {
        style.top = `${top.value - (reverseY.value ? height.value : 0)}px`;
        style.left = `${left.value - (reverseX.value ? width.value : 0)}px`;
    }
    return style;
});

const isDirectionXValid = computed(
    () => props.directionX === "left" || props.directionX === "right",
);
const isDirectionYValid = computed(
    () => props.directionY === "top" || props.directionY === "bottom",
);

async function calcAndSetPos(param: { x: number; y: number }) {
    top.value = param.y;
    left.value = param.x;
    width.value = 0;
    height.value = 0;
    reverseX.value = props.directionX === "left";
    reverseY.value = props.directionY === "top";
    await nextTick();
    const rect = el.value?.getBoundingClientRect();
    if (!rect) {
        return;
    }
    width.value = rect.width;
    height.value = rect.height;
    if (!(isDirectionXValid.value && isDirectionYValid.value)) {
        updateReverse(rect);
    }
}

function updateReverse(rect: DOMRect) {
    let { left: rectLeft, right: rectRight, top: rectTop, bottom: rectBottom } = rect;
    const { clientWidth, clientHeight } = document.documentElement;

    if (!isDirectionXValid.value) {
        const overflowLeft = props.minMargin - rectLeft;
        if (overflowLeft > 0) {
            rectLeft += overflowLeft;
            rectRight += overflowLeft;
            left.value += overflowLeft;
        }
        const overflowRight = rectRight + props.minMargin - clientWidth;
        if (overflowRight > 0) {
            if (props.transitionWhenOutX || rectLeft - rect.width - props.minMargin < 0) {
                left.value -= overflowRight;
            }
            else {
                reverseX.value = true;
            }
        }
    }

    if (!isDirectionYValid.value) {
        const overflowTop = props.minMargin - rectTop;
        if (overflowTop > 0) {
            rectTop += overflowTop;
            rectBottom += overflowTop;
            top.value += overflowTop;
        }
        const overflowBottom = rectBottom + props.minMargin - clientHeight;
        if (overflowBottom > 0) {
            if (props.revertWhenOutY === false) {
                top.value -= overflowBottom;
            }
            else {
                const revertOffset = typeof props.revertWhenOutY === "number"
                    ? props.revertWhenOutY
                    : 0;
                if (rectTop - rect.height - props.minMargin - revertOffset < 0) {
                    top.value -= overflowBottom;
                }
                else {
                    reverseY.value = true;
                    top.value -= revertOffset;
                }
            }
        }
    }
}

async function open(param?: { x: number; y: number }) {
    isOpen.value = true;
    if (!props.anchorMode) {
        if (!param) {
            throw new Error("[q-context-menu] no position provided");
        }
        lastOpenParam.value = { x: param.x, y: param.y };
        await calcAndSetPos(param);
        if (!isOpen.value) {
            return;
        }
    }
    isOpened.value = true;
    bindEvents();
    emit("open");
}

function close(param?: unknown) {
    if (!isOpen.value) {
        return;
    }
    isOpen.value = false;
    isOpened.value = false;
    lastOpenParam.value = null;
    hasNonNormalTypeItem.value = false;
    mouseInMenu.value = false;
    unbindEvents();
    emit("close", param ?? {});
}

async function refresh() {
    if (props.anchorMode || !isOpened.value || !lastOpenParam.value) {
        return;
    }
    await calcAndSetPos(lastOpenParam.value);
}

function closeIfCloseOnClickOutsideTrue(event: MouseEvent) {
    if (typeof props.closeOnClickOutside === "function") {
        if (props.closeOnClickOutside(event)) {
            close({ type: "click-outside", event });
        }
        return;
    }
    if (props.closeOnClickOutside) {
        close({ type: "click-outside", event });
    }
}

function clickOutsideHandler(event: MouseEvent) {
    if (el.value && event.composedPath().includes(el.value)) {
        return;
    }
    const toggle = props.toggleElement?.();
    if (toggle && event.composedPath().includes(toggle)) {
        event.stopImmediatePropagation();
        event.preventDefault();
        close({ type: "click-outside", event });
        return;
    }
    closeIfCloseOnClickOutsideTrue(event);
}

function preventEventWhenMouseNotInMenu(event: WheelEvent) {
    if (!mouseInMenu.value) {
        event.preventDefault();
    }
}

function closeWhenEscPressed(event: KeyboardEvent) {
    if (event.key === "Escape") {
        event.stopPropagation();
        close({ type: "press-esc", event });
    }
}

function closeWhenBlur(event: Event) {
    if (props.closeOnWindowBlur) {
        close({ type: "blur", event });
    }
}

function handleResize() {
    close();
}

function bindEvents() {
    if (props.closeWhenResize) {
        window.addEventListener("resize", handleResize, { capture: true });
    }
    if (props.preventWheelWhenOpen) {
        window.addEventListener("wheel", preventEventWhenMouseNotInMenu, {
            capture: true,
            passive: false,
        });
    }
    if (props.closeOnEsc) {
        window.addEventListener("keydown", closeWhenEscPressed, { capture: true });
    }
    window.addEventListener("blur", closeWhenBlur);
    window.addEventListener("click", clickOutsideHandler, { capture: true });
    window.addEventListener("contextmenu", clickOutsideHandler, { capture: true });
}

function unbindEvents() {
    window.removeEventListener("resize", handleResize, { capture: true });
    window.removeEventListener("wheel", preventEventWhenMouseNotInMenu, { capture: true });
    window.removeEventListener("keydown", closeWhenEscPressed, { capture: true });
    window.removeEventListener("blur", closeWhenBlur);
    window.removeEventListener("click", clickOutsideHandler, { capture: true });
    window.removeEventListener("contextmenu", clickOutsideHandler, { capture: true });
}

function declareNonNormalItemType() {
    hasNonNormalTypeItem.value = true;
}

let refreshTimer: ReturnType<typeof setTimeout> | undefined;

function handleItemsNumberChange() {
    if (props.anchorMode || props.disableAutoRefresh || !isOpened.value || !lastOpenParam.value) {
        return;
    }
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
        if (isOpened.value && lastOpenParam.value) {
            calcAndSetPos(lastOpenParam.value);
        }
    }, 0);
}

const instance = {
    get minMargin() {
        return props.minMargin;
    },
    close,
    declareNonNormalItemType,
    handleItemsNumberChange,
    emitter,
} satisfies ContextMenuInstance;

provide(ROOT_MENU_INSTANCE, () => instance);
provide(MENU_INSTANCE, () => instance);

onBeforeUnmount(() => {
    clearTimeout(refreshTimer);
    close({ type: "unmount" });
});

defineExpose({ open, close, refresh });
</script>

<template>
    <Teleport v-if="isOpen" :to="usedTeleportTo" :disabled="disabledTeleport">
        <div v-if="needOverlay" class="q-context-menu__overlay" />
        <div
            ref="el"
            v-bind="$attrs"
            class="q-context-menu"
            :class="[menuClass]"
            :style="wrapStyle"
            tabindex="-1"
            @mouseenter="mouseInMenu = true"
            @mouseleave="mouseInMenu = false"
            @contextmenu.prevent
        >
            <slot />
        </div>
    </Teleport>
</template>

<style scoped>
.q-context-menu {
    -webkit-app-region: no-drag;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    max-height: var(--q-contextmenu-max-height);
    outline: none;
    overflow: hidden auto;
    position: fixed;
    user-select: none;
    width: max-content;
}

.q-context-menu:not(.is-pure) {
    background-clip: padding-box;
    background-color: var(--bg_top_light);
    border: var(--border_secondary);
    border-radius: 8px;
    box-shadow: var(--shadow_bg_middle_secondary);
    padding: 4px;
}

.q-context-menu.is-pure {
    overflow: unset;
}

.q-context-menu__overlay {
    -webkit-app-region: no-drag;
    background-color: #0000;
    height: 100%;
    left: 0;
    pointer-events: none;
    position: fixed;
    top: 0;
    width: 100%;
    z-index: 9999;
}
</style>
