<script setup lang="ts">
import { computed } from "vue";
import QBadge from "./QBadge.vue";
import QIcon from "./QIcon.vue";

const props = withDefaults(
    defineProps<{
        liked?: boolean;
        count?: number;
        badgeText?: string;
        animating?: boolean;
    }>(),
    {
        liked: false,
        count: 0,
        badgeText: "",
        animating: false,
    },
);

const emit = defineEmits<{
    click: [];
}>();

const tooManyLikes = computed(() => props.count >= 10000);
const tooManyNewLikes = computed(() => (props.badgeText?.length ?? 0) > 2);
</script>

<template>
    <div
        class="q-like-button"
        :class="{
            'too-many-likes': tooManyLikes,
            'too-many-new-likes': tooManyNewLikes,
        }"
        @click="emit('click')"
    >
        <div class="like-button-wrapper">
            <QIcon
                :name="liked ? 'like_filled' : 'like'"
                :color="liked ? 'var(--brand_standard)' : 'var(--icon_secondary)'"
                size="16"
            />
            <QIcon
                v-if="animating"
                class="animate"
                name="like"
                color="var(--brand_standard)"
                size="16"
            />
        </div>
        <span class="total-likes">{{ count }}</span>
        <QBadge
            v-if="badgeText"
            :text="badgeText"
            theme="red"
        />
    </div>
</template>

<style scoped>
.q-like-button {
    align-items: center;
    background-color: transparent;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    height: 32px;
    justify-content: center;
    position: relative;
    width: 32px;
}

.q-like-button:hover {
    background: var(--fill_standard_secondary);
}

.q-like-button:active {
    background: var(--fill_standard_primary);
}

.q-like-button .like-button-wrapper {
    position: relative;
    z-index: 1;
}

.q-like-button .like-button-wrapper .q-svg-icon {
    margin-bottom: 4px;
}

.q-like-button .like-button-wrapper .animate {
    animation: floatUp 2s linear;
    height: 16px;
    left: -5px;
    opacity: 0;
    position: absolute;
    top: -15px;
    width: 16px;
}

.q-like-button .total-likes {
    display: inline-block;
    font-size: 12px;
    line-height: 5px;
    margin-bottom: 3px;
    pointer-events: none;
    text-align: center;
    text-wrap: nowrap;
    user-select: none;
}

.q-like-button :deep(.q-badge-sub) {
    position: absolute;
    right: unset;
    top: -8px;
    transform: translate(15px);
    z-index: 2;
}

.q-like-button.too-many-new-likes :deep(.q-badge-sub) {
    transform: translate(20px);
}

.q-like-button.too-many-likes {
    width: 40px;
}

@keyframes floatUp {
    0% { opacity: 1; transform: translateY(0) scale(0); }
    5% { opacity: 1; transform: translateY(0) scale(1.5); }
    25% { transform: translateY(-25px) translate(5px); }
    50% { opacity: 0.5; transform: translateY(-50px) translate(-5px); }
    100% { display: none; opacity: 0; transform: translateY(-100px); }
}
</style>
