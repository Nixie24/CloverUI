<script setup lang="ts">
import QIcon from "./QIcon.vue";

withDefaults(
    defineProps<{
        titleIcon?: string;
        title?: string;
        subTitle?: string;
        isLink?: boolean;
        tailDesc?: string;
        isSimple?: boolean;
    }>(),
    {
        titleIcon: "TextChannel",
        title: "",
        subTitle: "",
        isLink: true,
        tailDesc: "",
        isSimple: false,
    },
);
</script>

<template>
    <div class="q-list-item" :class="[{ 'is-simple': isSimple }]">
        <div class="q-list-item_title">
            <h5>
                <QIcon
                    v-if="!isSimple"
                    :name="titleIcon"
                    class="q-list-item_title_icon"
                    size="18"
                />
                <slot name="icon" />
                <slot name="title">
                    {{ title }}
                </slot>
            </h5>
            <h6 v-if="subTitle">
                <slot name="subTitle">
                    {{ subTitle }}
                </slot>
            </h6>
        </div>
        <div v-if="!isSimple" class="q-list-item_tail">
            <slot name="tail">
                {{ tailDesc }}
            </slot>
            <slot name="tailIcon">
                <QIcon v-if="isLink" name="arrow_right" class="q-list-item_tail_icon" size="18" />
            </slot>
        </div>
    </div>
</template>

<style scoped>
.q-list-item {
    align-items: center;
    background-color: var(--fill_light_primary);
    display: flex;
    justify-content: space-between;
    padding: 12px 17px;
    position: relative;
    user-select: none;
}

.q-list-item.is-simple {
    justify-content: center;
}

.q-list-item.is-simple .q-list-item_title h5,
.q-list-item.is-simple .q-list-item_title h6 {
    margin-bottom: 0;
    padding: 0;
    text-align: center;
}

.q-list .q-list-item:not(:first-child) {
    border-top: none;
}

.q-list-item:not(:last-child):not(:hover)::after {
    background-color: #00000014;
    bottom: 0;
    content: "";
    display: block;
    height: 1px;
    left: 17px;
    position: absolute;
    right: 17px;
}

.q-list-item:hover {
    background: var(--list-hover);
}

.q-list-item:active {
    background: var(--list-pressed);
}

.q-list-item_title_icon {
    margin-right: 9px;
    margin-top: -1px;
}

.q-list-item_title h5 {
    align-items: center;
    color: var(--text-primary);
    display: flex;
    font-size: 14px;
    font-weight: 400;
    margin-bottom: 4px;
    margin-top: 0;
}

.q-list-item_title h6 {
    color: var(--text-secondary-01);
    font-size: 12px;
    margin: 0;
    padding-left: 28px;
}

.q-list-item_tail {
    align-items: center;
    color: var(--text-secondary-01);
    display: flex;
    font-size: 14px;
}

.q-list-item_tail_icon {
    color: var(--icon-primary);
    margin-left: 3px;
    margin-top: -1px;
}
</style>
