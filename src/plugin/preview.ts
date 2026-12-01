import { registerSettingsPage, type SettingsPageCleanup } from "@clovernt/sdk";
import { createApp } from "vue";
import styles from "./preview.css?inline";
import PreviewApp from "./PreviewApp.vue";

const PAGE_ID = "ui:preview";

function mountPreview(container: HTMLElement): SettingsPageCleanup {
    const style = document.createElement("style");
    style.dataset.cloverntUiPreview = "";
    style.textContent = styles;
    document.head.append(style);

    const host = document.createElement("div");
    host.className = "clui-page-host";
    container.append(host);

    const app = createApp(PreviewApp);
    try {
        app.mount(host);
    }
    catch (error) {
        host.remove();
        style.remove();
        throw error;
    }

    return () => {
        app.unmount();
        host.remove();
        style.remove();
    };
}

registerSettingsPage({
    id: PAGE_ID,
    plugin: "CloverUI",
    title: "组件库预览",
    description: "浏览并试用 @clovernt/ui 提供的 QQNT 组件。\n除非你是开发者，我们不建议你在 CloverNT 中使用该插件",
    placement: "panel",
    render: mountPreview,
});
