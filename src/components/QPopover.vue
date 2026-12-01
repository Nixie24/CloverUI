<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        show?: boolean;
        positionAnchor?: string;
        anchorMode?: boolean;
        horizontalFirst?: boolean;
        bottom?: boolean;
        overlay?: boolean;
        teleportTo?: string;
        disabledTeleport?: boolean;
    }>(),
    {
        show: true,
        positionAnchor: "",
        anchorMode: false,
        horizontalFirst: false,
        bottom: false,
        overlay: true,
        teleportTo: "body",
        disabledTeleport: false,
    },
);

const emit = defineEmits<{
    close: [];
}>();

const popoverStyle = computed<Record<string, string>>(() => {
    const style: Record<string, string> = {};
    if (props.positionAnchor) {
        style.positionAnchor = props.positionAnchor;
    }
    return style;
});
</script>

<template>
    <Teleport :to="teleportTo" :disabled="disabledTeleport">
        <div v-if="show">
            <div v-if="overlay" class="q-popover__overlay" @click="emit('close')" />
            <div
                class="q-popover"
                :class="{
                    'anchor-mode': anchorMode,
                    'anchor-horizontal-first': horizontalFirst,
                    'anchor-bottom': bottom,
                }"
                :style="popoverStyle"
            >
                <slot />
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.q-popover {
    -webkit-app-region: no-drag;
    border-radius: 8px;
    box-sizing: content-box;
    display: flex;
    flex-direction: column;
    max-width: calc(100vw - 20px);
    min-width: 282px;
    position: fixed;
    user-select: text;
    width: 322px;
    word-break: break-all;
    z-index: var(--z-index-popup);
}

.q-popover.anchor-mode {
    position-visibility: always;
}

.q-popover.anchor-horizontal-first {
    inset: anchor(top) auto auto calc(anchor(right) + 8px);
}

.q-popover.anchor-bottom {
    inset: calc(anchor(bottom) + 8px) auto auto anchor(left);
}

.q-popover__anchor {
    pointer-events: none;
    position: fixed;
    visibility: hidden;
}

.q-popover__overlay {
    -webkit-app-region: no-drag;
    background-color: transparent;
    height: 100%;
    left: 0;
    pointer-events: none;
    position: fixed;
    top: 0;
    width: 100%;
    z-index: var(--z-index-max);
}
</style>
