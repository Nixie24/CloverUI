<script setup lang="ts">
import { computed, useSlots } from "vue";
import QButton from "./QButton.vue";

const props = withDefaults(
    defineProps<{
        imageType?: string;
        image?: string;
        title?: string;
        subTitle?: string;
        isHalfSize?: boolean;
        btnText?: string;
        showBtn?: boolean;
    }>(),
    {
        imageType: "default",
        image: "",
        title: "",
        subTitle: "",
        isHalfSize: false,
        btnText: "",
        showBtn: undefined,
    },
);

const emit = defineEmits<{
    "btn-click": [];
}>();

const slots = useSlots();

const showTitle = computed(() => !!(props.title || slots.title));
const showSubTitle = computed(() => !!(props.subTitle || slots.subTitle));
const needShowBtn = computed(() => props.showBtn === undefined
    ? !!(props.btnText || slots.default)
    : props.showBtn);
const btnSize = computed(() => props.isHalfSize ? "small" : "default");
</script>

<template>
    <div class="q-empty-page" :class="[{ 'is-half-size': isHalfSize }]">
        <div class="q-empty-page-img" v-html="image" />
        <slot v-if="showTitle" name="title">
            <span class="q-empty-page-title">{{ title }}</span>
        </slot>
        <slot v-if="showSubTitle" name="subTitle">
            <span class="q-empty-page-sub_title">{{ subTitle }}</span>
        </slot>
        <slot v-if="needShowBtn" name="default">
            <QButton class="q-empty-page-btn" :size="btnSize" @click="emit('btn-click')">
                {{ btnText }}
            </QButton>
        </slot>
    </div>
</template>

<style scoped>
.q-empty-page {
    align-items: center;
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: center;
}

.q-empty-page-img {
    -webkit-user-drag: none;
}

.q-empty-page-img :deep(svg) {
    color: var(--icon_primary);
    display: block;
    height: 100%;
    width: 100%;
}

.q-empty-page-title {
    color: var(--text_primary);
    font-size: min(var(--font_size_4), 20px);
    font-weight: 400;
    line-height: min(var(--line_height_4), 26px);
    margin-top: 24px;
}

.q-empty-page-sub_title {
    color: var(--text_secondary);
    font-size: min(var(--font_size_3), 18px);
    font-weight: 400;
    line-height: min(var(--line_height_3), 24px);
    margin-top: 4px;
}

.q-empty-page-btn {
    margin-top: 16px;
}

.q-empty-page.is-half-size .q-empty-page-img {
    width: 80px;
}

.q-empty-page.is-half-size .q-empty-page-title {
    font-size: min(var(--font_size_3), 18px);
    line-height: min(var(--line_height_3), 24px);
}

.q-empty-page.is-half-size .q-empty-page-sub_title {
    font-size: min(var(--font_size_2), 16px);
    line-height: min(var(--line_height_2), 22px);
}
</style>
