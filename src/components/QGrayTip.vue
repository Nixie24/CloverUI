<script setup lang="ts">
import QIcon from "./QIcon.vue";

withDefaults(
    defineProps<{
        icon?: string;
        iconSize?: string | number;
    }>(),
    {
        icon: "",
        iconSize: 16,
    },
);
</script>

<template>
    <div class="q-gray-tip">
        <QIcon
            v-if="icon"
            class="q-gray-tip__icon"
            :name="icon"
            :size="iconSize"
        />
        <span class="q-gray-tip__text">
            <slot />
        </span>
    </div>
</template>

<style scoped>
.q-gray-tip {
    color: var(--text-secondary-01);
    display: inline-block;
}

.q-gray-tip__icon {
    margin-right: 10px;
}

.q-gray-tip__icon,
.q-gray-tip__text {
    display: inline-block;
    vertical-align: middle;
}

.q-gray-tip__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
