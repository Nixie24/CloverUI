<script setup lang="ts">
import QIcon from "./QIcon.vue";
withDefaults(
    defineProps<{
        isNumber?: boolean;
        bgBrand?: boolean;
        content?: string | number;
        downward?: boolean;
        anchor?: boolean;
    }>(),
    {
        isNumber: false,
        bgBrand: false,
        content: "",
        downward: false,
        anchor: false,
    },
);

const emit = defineEmits<{
    click: [];
}>();
</script>

<template>
    <div
        class="q-notification"
        :class="bgBrand ? 'theme-primary' : 'theme-default'"
        @click="emit('click')"
    >
        <div class="icon" :class="{ downward: isNumber || downward }">
            <QIcon
                name="notification_up"
                class="svg icon-white"
                size="16"
                color="var(--icon_white)"
            />
            <QIcon
                name="notification_up"
                class="svg icon-primary"
                size="16"
                color="var(--brand_standard)"
            />
        </div>
        <div v-if="content" class="content" :class="{ 'is-number': isNumber }">
            {{ content }}
        </div>
        <div v-if="anchor" class="anchor" />
    </div>
</template>

<style scoped>
.q-notification {
    align-items: center;
    border: 1px solid;
    border-radius: 32px;
    box-shadow: 0 2px 4px #0000000a;
    box-sizing: border-box;
    color: var(--text_primary);
    display: inline-flex;
    font-weight: 400;
    height: 28px;
    justify-content: center;
    padding: 5px 16px;
    position: relative;
    user-select: none;
}

.q-notification .icon {
    align-items: center;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    height: 16px;
    justify-content: center;
    overflow: hidden;
    position: relative;
    top: -2px;
    width: 16px;
}

.q-notification .icon .svg {
    display: none;
}

.q-notification .icon.downward {
    top: 1px;
    transform: rotate(180deg);
}

.q-notification .content {
    font-size: 12px;
    margin-left: 4px;
    text-align: center;
}

.q-notification .content:not(.is-number) {
    min-width: 40px;
}

.q-notification .anchor {
    background-color: inherit;
    bottom: -8px;
    height: 10px;
    left: 50%;
    position: absolute;
    transform: rotate(45deg) translate(-50%);
    transform-origin: center center;
    width: 10px;
}

.q-notification.theme-default {
    background-color: var(--bg_top_light);
    border-color: var(--border_standard);
}

.q-notification.theme-default .content {
    color: var(--brand_standard);
}

.q-notification.theme-default:hover {
    background-color: var(--nt_bg_top_light_2_overlay_hover_2_mix);
}

.q-notification.theme-default:active {
    background-color: var(--nt_bg_top_light_2_overlay_pressed_2_mix);
}

.q-notification.theme-default:active .content,
.q-notification.theme-default:active .icon {
    opacity: 0.5;
}

.q-notification.theme-primary {
    background-color: var(--brand_standard);
    border-color: var(--border_standard);
}

.q-notification.theme-primary .content {
    color: var(--on_brand_primary);
}

.q-notification.theme-primary:hover {
    background-color: var(--nt_brand_standard_2_overlay_hover_brand_2_mix);
}

.q-notification.theme-primary:active {
    background-color: var(--nt_brand_standard_2_overlay_pressed_brand_2_mix);
}

.q-notification.theme-primary:active .content,
.q-notification.theme-primary:active .icon {
    opacity: 0.5;
}

.q-notification.theme-default .icon-primary,
.q-notification.theme-primary .icon-white {
    display: block;
}
</style>
