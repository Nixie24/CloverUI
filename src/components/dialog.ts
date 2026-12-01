import { type App, type ComponentPublicInstance, createApp, h } from "vue";
import QDialog from "./QDialog.vue";

export interface DialogOptions {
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
    showConfirm?: boolean;
    showCancel?: boolean;
    confirmText?: string;
    cancelText?: string;
    confirmTheme?: "primary" | "secondary" | "error";
    cancelTheme?: "primary" | "secondary" | "error";
    onConfirm?: (event: MouseEvent) => void;
    onCancel?: (event: MouseEvent) => void;
    onClose?: (event: Event) => void;
    onOpened?: () => void;
    onClosed?: () => void;
}

export interface DialogInstance extends ComponentPublicInstance {
    show: () => void;
    close: () => void;
    update: (options: { title?: string; content?: string }) => void;
    getDefaultFirstFocusEl: () => HTMLElement | undefined;
    getDialogEl: () => HTMLElement | undefined;
}

/**
 * 命令式打开对话框。关闭动画结束后自动卸载实例，
 * 返回的实例可直接调用 show / close / update。
 */
export function createDialog(options: DialogOptions = {}): DialogInstance {
    if (typeof document === "undefined") {
        throw new Error("createDialog 只能在浏览器环境调用");
    }

    const {
        onConfirm,
        onCancel,
        onClose,
        onOpened,
        onClosed,
        ...props
    } = options;

    const container = document.createElement("div");
    let app: App<Element> | undefined;

    const handleClosed = () => {
        onClosed?.();
        app?.unmount();
        app = undefined;
        container.remove();
    };

    app = createApp({
        render: () => h(QDialog, {
            ...props,
            modelValue: false,
            onConfirm,
            onCancel,
            onClose,
            opened: onOpened,
            closed: handleClosed,
        }),
    });

    const instance = app.mount(container) as unknown as DialogInstance;
    instance.show();
    return instance;
}
