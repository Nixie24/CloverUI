<script setup lang="ts">
import QToastItem from "./QToastItem.vue";

interface ToastItem {
    id: string | number;
    text?: string;
    icon?: string;
    noIcon?: boolean;
    loading?: boolean;
}

withDefaults(
    defineProps<{
        items?: ToastItem[];
        teleportTo?: string;
        disabledTeleport?: boolean;
        updating?: boolean;
    }>(),
    {
        items: () => [],
        teleportTo: "body",
        disabledTeleport: false,
        updating: false,
    },
);
</script>

<template>
    <Teleport
        :to="teleportTo"
        :disabled="disabledTeleport"
    >
        <div class="q-toast" :class="{ 'q-toast--updating': updating }">
            <TransitionGroup name="q-toast-transition">
                <QToastItem
                    v-for="item in items"
                    :key="item.id"
                    :text="item.text"
                    :icon="item.icon"
                    :no-icon="item.noIcon"
                    :loading="item.loading"
                    class="q-toast-transition-item"
                />
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style scoped>
.q-toast {
    align-items: center;
    display: inline-flex;
    flex-direction: column;
    left: 0;
    pointer-events: none;
    position: fixed;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    z-index: var(--z-index-toast);
}

.q-toast-transition-item {
    animation: none;
}

.q-toast--updating .q-toast-transition-move {
    animation: none;
    transition: none;
}

.q-toast-transition-enter-active {
    animation: toast-bounce-in 0.16s cubic-bezier(0.4, 0, 0.2, 1) both;
}

.q-toast-transition-leave-active {
    animation: toast-bounce-out 80ms linear both;
}

.q-toast-transition-enter-from,
.q-toast-transition-leave-to {
    opacity: 0;
    transform: scale(0);
}

@keyframes toast-bounce-in {
    0% { opacity: 0; transform: scale(0); }
    50% { opacity: 0; }
    100% { opacity: 1; transform: scale(1); }
}

@keyframes toast-bounce-out {
    0% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: scale(0); }
}
</style>
