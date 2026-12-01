<script setup lang="ts">
withDefaults(
    defineProps<{
        color?: string;
    }>(),
    {
        color: "orange",
    },
);
</script>

<template>
    <div class="q-tag" :class="[[`q-tag--${color}`]]">
        <slot />
    </div>
</template>

<style scoped>
.q-tag {
    border-radius: 4px;
    display: inline-block;
    font-size: var(--font_size_1);
    padding: 1px 4px;
}

.q-tag--orange {
    background-color: var(--tag_orange_bg);
    color: var(--tag_orange_text);
}

.q-tag--blue {
    background-color: var(--tag_blue_bg);
    color: var(--tag_blue_text);
}

.q-tag--purple {
    background-color: var(--tag_purple_bg);
    color: var(--tag_purple_text);
}

.q-tag--grey {
    background-color: var(--tag_gray_bg);
    color: var(--tag_gray_text);
}
</style>
