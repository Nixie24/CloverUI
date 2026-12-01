<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        prefix?: string;
        suffix?: string;
        countLimit?: number;
        count?: number;
        text?: string;
        showZero?: boolean;
        isDot?: boolean;
        size?: string;
        theme?: string;
        verticalAlign?: string;
    }>(),
    {
        prefix: "",
        suffix: "+",
        countLimit: 99,
        count: 0,
        text: "",
        showZero: false,
        isDot: false,
        size: "large",
        theme: "red",
        verticalAlign: "",
    },
);

const formattedCount = computed(() => props.count > props.countLimit
    ? `${props.countLimit}${props.suffix}`
    : props.count);
const showZeroBadge = computed(() => props.showZero && props.count <= 0);
const isTextPureChinese = computed(() => !!props.text && /^[\u4e00-\u9fa5]+$/.test(props.text)); // 原版 QQ 的范围，只包含基本汉字（不含符号）
</script>

<template>
    <span
        class="q-badge"
        :class="[`q-badge__${theme}`]"
        :style="verticalAlign ? `vertical-align: ${verticalAlign};` : ''"
    >
        <slot />
        <sub
            v-if="!isDot && text"
            class="q-badge-sub q-badge-text"
            :class="[
                `q-badge__${theme}`,
                isTextPureChinese ? 'q-badge-text-chinese' : '',
            ]"
        >
            <i>{{ text }}</i>
        </sub>
        <sub
            v-else-if="!isDot && (count > 0 || showZeroBadge)"
            class="q-badge-sub q-badge-num"
            :class="[`q-badge__${theme}`]"
        >
            <i v-if="prefix">{{ prefix }}</i>
            <i>{{ formattedCount }}</i>
        </sub>
        <sub
            v-else-if="isDot && count > 0"
            class="q-badge-sub q-badge-dot"
            :class="[
                `q-badge-dot__${size}`,
                `q-badge__${theme}`,
            ]"
        />
    </span>
</template>

<style scoped>
.q-badge {
    display: inline-block;
    line-height: 1;
    margin-right: 20px;
    position: relative;
    user-select: none;
}

.q-badge > .q-badge-sub {
    position: absolute;
    right: 0;
    top: 0;
    transform: translate(50%, -50%);
    transform-origin: 100% 0;
    vertical-align: top;
}

.q-badge-sub {
    display: inline-block;
}

.q-badge-sub.q-badge__red {
    background-color: var(--feedback_error);
}

.q-badge-sub.q-badge__blue {
    background-color: var(--brand_standard);
}

.q-badge-sub.q-badge__grey {
    background-color: var(--fill_standard_primary);
}

.q-badge-dot {
    border-radius: 100%;
}

.q-badge-dot__large {
    height: 8px;
    width: 8px;
}

.q-badge-dot__small {
    height: 6px;
    width: 6px;
}

.q-badge-num,
.q-badge-text {
    align-items: center;
    border-radius: 10px;
    box-sizing: border-box;
    color: var(--text_white);
    display: inline-flex;
    font-weight: 600;
    height: 16px;
    justify-content: center;
    line-height: 16px;
    min-width: 16px;
    padding: 0 4px;
    text-align: center;
    text-wrap: nowrap;
    user-select: none;
    width: fit-content;
}

.q-badge-num {
    font-size: 10px;
}

.q-badge-text {
    font-size: 8px;
}

.q-badge-num i,
.q-badge-text i {
    display: inline-block;
    font-style: normal;
}

.q-badge-text.q-badge-text-chinese {
    font-size: 10px;
}
</style>
