<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        type?: "horizontal" | "vertical";
        color?: string;
    }>(),
    {
        type: "horizontal",
        color: "",
    },
);

const className = computed(
    () => `q-divider q-divider__${props.type === "vertical"
        ? "vertical"
        : "horizontal"}`,
);
const style = computed(() => props.color
    ? `background-color: ${props.color}`
    : "");
</script>

<template>
    <div :class="className" :style="style" />
</template>

<style scoped>
.q-divider {
    background-color: var(--border_standard);
    border: none;
    margin: 0 8px;
}

.q-divider__horizontal {
    height: 1px;
    width: 100%;
}

.q-divider__vertical {
    height: 100%;
    width: 1px;
}
</style>
