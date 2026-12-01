<script setup lang="ts">
import QIcon from "./QIcon.vue";
import QIconAnimate from "./QIconAnimate.vue";

withDefaults(
    defineProps<{
        text?: string;
        icon?: string;
        noIcon?: boolean;
        loading?: boolean;
    }>(),
    {
        text: "",
        icon: "",
        noIcon: false,
        loading: false,
    },
);
</script>

<template>
    <div
        class="q-toast-item"
        :class="{ 'q-toast-item--no-icon': noIcon }"
    >
        <span
            v-if="!noIcon && (loading || icon)"
            class="q-toast__icon"
            :class="{ 'q-toast__icon--loading': loading }"
        >
            <QIconAnimate
                v-if="loading"
                name="LoadingWhite"
                size="24"
            />
            <QIcon
                v-else
                :name="icon"
                color="var(--text_white)"
                size="24"
            />
        </span>
        <span class="q-toast__content">{{ text }}</span>
        <slot />
    </div>
</template>

<style scoped>
.q-toast-item {
    -electron-corner-smoothing: 100%;
    align-items: center;
    backdrop-filter: blur(20px);
    background-clip: padding-box;
    background-color: #0009;
    border-radius: 16px;
    box-shadow: var(--shadow_bg_top);
    color: var(--text_white);
    cursor: default;
    display: flex;
    flex-direction: column;
    font-size: 14px;
    height: 108px;
    justify-content: center;
    line-height: 20px;
    margin: 0 10px;
    width: 108px;
}

/* QQ 的 toast 背景按主题分档，暗色 #616161、亮色 #737373 */
:global(body.q-theme-tokens-dark) .q-toast-item,
:global(body[q-theme="dark"]) .q-toast-item {
    background-color: #616161;
}

:global(body.q-theme-tokens-light) .q-toast-item,
:global(body[q-theme="light"]) .q-toast-item {
    background-color: #737373;
}

.q-toast-item .q-toast__content {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.q-toast-item--no-icon {
    align-items: center;
    border-radius: 16px;
    display: flex;
    flex-direction: row;
    height: fit-content;
    justify-content: space-between;
    max-width: 256px;
    padding: 12px 16px;
    width: fit-content;
}

.q-toast-item--no-icon:has(.q-toast__guide-tips) .q-toast__content {
    max-width: 154px;
}

.q-toast-item--no-icon .q-toast__content {
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    flex: 1 1 0;
    max-width: 224px;
    overflow: hidden;
    text-align: justify;
    text-overflow: ellipsis;
    word-break: break-all;
}

.q-toast-item--no-icon span {
    margin-left: 0;
}

.q-toast__guide-tips {
    align-items: center;
    color: #fffc;
    display: flex;
    margin-left: 12px;
}

.q-toast__guide-tips--no-arrow {
    color: #fffc;
}

.q-toast__icon {
    margin-bottom: 8px;
}

.q-toast__icon--loading {
    padding: 2px;
}
</style>
