<script setup lang="ts">
withDefaults(
    defineProps<{
        defaultOpen?: string[];
        defaultOpenAnimation?: boolean;
        canCollapse?: boolean;
    }>(),
    {
        defaultOpen: () => [],
        defaultOpenAnimation: true,
        canCollapse: true,
    },
);
</script>

<template>
    <div class="q-collapse">
        <slot />
    </div>
</template>
