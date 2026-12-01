<template>
    <div class="q-list">
        <slot />
    </div>
</template>

<style scoped>
.q-list {
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 8px;
    overflow-x: hidden;
    overflow-y: scroll;
    width: 100%;
}
</style>
