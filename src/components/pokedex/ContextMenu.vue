<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import { useFloating, autoUpdate, offset, flip, shift } from '@floating-ui/vue';

const props = defineProps({
    // Lets the parent force the menu shut (e.g. when the screen collapses).
    disabled: Boolean,
    placement: { type: String, default: 'bottom' },
});

const open = ref(false);
const trigger = ref(null);
const menu = ref(null);

const { floatingStyles } = useFloating(trigger, menu, {
    open,
    placement: props.placement,
    strategy: 'fixed',
    middleware: [offset(6), flip(), shift({ padding: 8 })],
    // Only tracks scroll/resize while the menu is open.
    whileElementsMounted: autoUpdate,
});

function toggle() {
    if (!props.disabled) open.value = !open.value;
}

function close() {
    open.value = false;
}

// Close on outside click / Escape, only while open.
function onPointerDown(event) {
    if (trigger.value?.contains(event.target) || menu.value?.contains(event.target)) return;
    close();
}
function onKeydown(event) {
    if (event.key === 'Escape') close();
}

watch(open, (isOpen) => {
    if (isOpen) {
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeydown);
    } else {
        document.removeEventListener('pointerdown', onPointerDown);
        document.removeEventListener('keydown', onKeydown);
    }
});

watch(() => props.disabled, (disabled) => {
    if (disabled) close();
});

onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
    <span ref="trigger" class="pkd-context-trigger" @click="toggle">
        <slot name="trigger" :open="open" />
    </span>

    <!-- Teleported so no ancestor's overflow, transform or opacity can clip or fade it. -->
    <Teleport to="body">
        <Transition name="pkd-menu">
            <div v-if="open" ref="menu" class="pkd-context-menu" :style="floatingStyles" role="menu" @click="close">
                <slot :close="close" />
            </div>
        </Transition>
    </Teleport>
</template>

<style lang="scss" scoped>
.pkd-context-menu {
    z-index: 10; // above the shells and the actions row
    min-width: 140px;
    padding: 4px;
    background-color: rgb(34, 34, 34);
    border: 2px solid rgb(184, 184, 184);
    border-radius: 8px;
    color: white;
    display: flex;
    flex-direction: column;
}

.pkd-menu-enter-active,
.pkd-menu-leave-active {
    transition: opacity 0.12s ease;
}

.pkd-menu-enter-from,
.pkd-menu-leave-to {
    opacity: 0;
}
</style>

<!-- Items are slotted in from the parent, so style them without scoping. -->
<style lang="scss">
.pkd-context-menu .pkd-menu-item {
    background: none;
    border: 0;
    color: inherit;
    text-align: left;
    padding: 6px 10px;
    border-radius: 4px;
    cursor: pointer;

    &:hover,
    &:focus-visible {
        background-color: rgb(59, 63, 104);
        outline: none;
    }
}
</style>
