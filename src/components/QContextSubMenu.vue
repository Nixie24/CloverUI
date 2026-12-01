<script setup lang="ts">
import { nextTick, ref } from "vue";
import QContextMenuItem from "./QContextMenuItem.vue";

withDefaults(
    defineProps<{
        icon?: string;
        disabled?: boolean;
        pure?: boolean;
    }>(),
    {
        icon: undefined,
        disabled: false,
        pure: false,
    },
);

const root = ref<HTMLElement>();
const container = ref<HTMLElement>();
const open = ref(false);
const pos = ref({ left: 0, top: 0 });

// 容器是 position:fixed，才能不被父菜单的 overflow:hidden 裁掉，所以要自己算坐标
async function openMenu() {
    open.value = true;
    await nextTick();
    const anchor = root.value;
    const panel = container.value;
    if (!anchor || !panel) {
        return;
    }
    const rect = anchor.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    let left = rect.right;
    if (left + width > window.innerWidth) {
        left = rect.left - width;
    }
    let top = rect.top - 4;
    if (top + height > window.innerHeight) {
        top = Math.max(4, window.innerHeight - height - 4);
    }
    pos.value = {
        left: Math.max(4, left),
        top: Math.max(4, top),
    };
}
</script>

<template>
    <div
        ref="root"
        class="q-context-sub-menu"
        @mouseenter="openMenu"
        @mouseleave="open = false"
    >
        <QContextMenuItem
            :icon="icon"
            :disabled="disabled"
            :is-sub-menu-ui="true"
            show-next-icon
        >
            <slot name="label" />
        </QContextMenuItem>
        <div
            v-show="open"
            ref="container"
            class="q-context-sub-menu__container"
            :class="{ 'is-pure': pure }"
            :style="{ left: `${pos.left}px`, top: `${pos.top}px` }"
        >
            <slot />
        </div>
    </div>
</template>

<style scoped>
.q-context-sub-menu {
    -webkit-app-region: no-drag;
    position: relative;
    width: 100%;
}

.q-context-sub-menu:before {
    content: "";
    height: 100%;
    left: -5px;
    position: absolute;
    right: -5px;
    z-index: -1;
}

.q-context-sub-menu__container {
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

.q-context-sub-menu__container:not(.is-pure) {
    background-clip: padding-box;
    background-color: var(--bg_top_light);
    border: var(--border_secondary);
    border-radius: 8px;
    box-shadow: var(--shadow_bg_middle_secondary);
    padding: 4px;
}

.q-context-sub-menu__container.is-pure {
    overflow: unset;
}
</style>
