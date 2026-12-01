import {
    defineComponent,
    h,
    type ObjectDirective,
    reactive,
    ref,
    render,
    type VNode,
} from "vue";
import QTooltip from "../components/QTooltip.vue";

export interface TooltipsParams {
    text?: string;
    disabled?: boolean;
    position?: "top" | "left" | "right" | "bottom" | "follow";
    trigger?: "hover" | "click";
    allowHover?: boolean;
    delay?: number;
    maxWidth?: number | string;
    tipMargin?: number;
    activator?: HTMLElement;
    hideWhenBlur?: boolean;
    showWhenEllipsis?: boolean;
    width?: number;
    height?: number;
    teleportTo?: string | HTMLElement;
    hideWhenClickOutside?: boolean | ((event: Event) => boolean);
    hideWhenResize?: boolean;
    hideWhenOutsideScroll?: boolean;
    preventOutsideScroll?: boolean;
    margin?: number;
    zIndex?: number;
    attrs?: Record<string, unknown>;
    [key: string]: unknown;
}

const TooltipsWrapper = defineComponent({
    name: "QTooltipsWrapper",
    props: {
        params: {
            type: Object,
            default: () => ({}),
        },
    },
    setup(props, { expose }) {
        const params = ref(reactive({ ...(props.params as TooltipsParams) }));
        const tooltipsRef = ref<InstanceType<typeof QTooltip>>();

        expose({
            setParams: (next: TooltipsParams) => {
                if (next) {
                    params.value = reactive({ ...next });
                }
            },
            tooltipsRef,
        });

        return () => {
            const value = params.value;
            return h(
                QTooltip,
                {
                    ref: tooltipsRef,
                    disabled: value.disabled || !value.text,
                    position: value.position,
                    revertWhenOverflow: value.revertWhenOverflow as boolean | undefined,
                    trigger: value.trigger,
                    allowHover: value.allowHover,
                    delay: value.delay,
                    maxWidth: value.maxWidth,
                    tipMargin: value.tipMargin,
                    activator: value.activator,
                    hideWhenBlur: value.hideWhenBlur,
                    showWhenEllipsis: value.showWhenEllipsis,
                    width: value.width,
                    height: value.height,
                    teleportTo: value.teleportTo,
                    hideWhenClickOutside: value.hideWhenClickOutside,
                    hideWhenResize: value.hideWhenResize,
                    hideWhenOutsideScroll: value.hideWhenOutsideScroll,
                    preventOutsideScroll: value.preventOutsideScroll,
                    margin: value.margin,
                    zIndex: value.zIndex,
                },
                {
                    default: () => value.text,
                },
            );
        };
    },
});

const containers = new WeakMap<HTMLElement, HTMLElement>();
const vnodes = new WeakMap<HTMLElement, VNode>();
const controllers = new WeakMap<HTMLElement, AbortController>();

function bindActivatorProps(
    el: HTMLElement,
    activatorProps: Record<string, unknown>,
) {
    const controller = new AbortController();
    for (const [key, value] of Object.entries(activatorProps)) {
        if (!key.startsWith("on") || typeof value !== "function") {
            continue;
        }
        el.addEventListener(key.slice(2).toLowerCase(), value as EventListener, {
            signal: controller.signal,
        });
    }
    return controller;
}

function normalize(value: string | TooltipsParams) {
    return typeof value === "string"
        ? { text: value }
        : value;
}

function mount(el: HTMLElement, value: string | TooltipsParams | undefined) {
    if (!value) {
        return;
    }
    const params = normalize(value);
    if (!params || !params.text) {
        return;
    }
    const { attrs, ...rest } = params;
    const container = document.createElement("div");
    const vnode = h(TooltipsWrapper, {
        ...(attrs!),
        params: rest,
        onVnodeMounted: () => {
            // eslint-disable-next-line ts/no-unsafe-assignment, ts/no-unsafe-member-access
            const tooltips = vnode.component?.exposed?.tooltipsRef?.value;
            if (!tooltips) {
                return;
            }
            // eslint-disable-next-line ts/no-unsafe-assignment, ts/no-unsafe-call, ts/no-unsafe-member-access
            const activatorProps = tooltips.getActivatorProps();
            controllers.set(
                el,
                bindActivatorProps(el, activatorProps as Record<string, unknown>),
            );
        },
    });
    render(vnode, container);
    containers.set(el, container);
    vnodes.set(el, vnode);
}

function update(el: HTMLElement, value: string | TooltipsParams | undefined) {
    if (!containers.has(el)) {
        mount(el, value);
        return;
    }
    const vnode = vnodes.get(el);
    if (!vnode) {
        return;
    }
    const params = value
        ? normalize(value)
        : undefined;
    if (!params || !params.text) {
        unmount(el);
        return;
    }
    const { attrs: _attrs, ...rest } = params;
    (vnode.component?.exposed?.setParams as ((next: unknown) => void) | undefined)?.(
        rest,
    );
}

function unmount(el: HTMLElement) {
    const container = containers.get(el);
    if (container) {
        render(null, container);
        container.remove();
    }
    controllers.get(el)?.abort();
    containers.delete(el);
    vnodes.delete(el);
    controllers.delete(el);
}

export const vTooltips: ObjectDirective<
    HTMLElement,
    string | TooltipsParams | undefined
> = {
    mounted(el, binding) {
        mount(el, binding.value);
    },
    updated(el, binding) {
        update(el, binding.value);
    },
    beforeUnmount(el) {
        unmount(el);
    },
};

export default vTooltips;
