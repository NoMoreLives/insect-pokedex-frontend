<script setup>
const props = defineProps({
    expanded: {
        type: Boolean,
        default: false,
    },
    screenOn: {
        type: Boolean,
        default: false,
    }
})
</script>

<template>
    <div class="pkd-screen" :class="{ 'pkd-screen-collapsed': !props.expanded, 'pkd-screen-off': !props.screenOn }">
        <div class="pkd-screen-fill"></div>
        <div class="pkd-screen-content">
            <slot />
        </div>
        <!-- Outside the scroll container so it isn't clipped, and above the shells so it's clickable in the cutout -->
        <div class="pkd-screen-actions">
            <slot name="actions" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use '../../styles/pokedex' as *;

// Expanded: fills whatever the two shells leave of the viewport, so the shells sit at the
// very top and bottom of the phone. The safe-area insets cover notches / gesture bars.
// It never goes below the minimum, so very short (landscape) screens scroll instead.
$screen-min-expanded-height: u(120);
$screen-expanded-height: calc(100dvh - #{u($shell-height * 2)} - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
$screen-expanded-height-fallback: calc(100vh - #{u($shell-height * 2)} - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
$screen-min-height: 10px;
// How far the screen colour extends underneath each shell so it is visible
// through the shell holes. Purely visual, doesn't affect layout. Tune freely.
$screen-shell-overlap: u(80);

// The root's height is the real gap between the shells (no negative margins).
// No z-index here on purpose: that would make a stacking context and trap
// .pkd-screen-actions below the shells. Without it, the fill and content (z-index auto)
// still paint below the shells (z-index 1), and the actions (z-index 2) paint above them.
.pkd-screen {
    position: relative;
    height: max($screen-min-expanded-height, $screen-expanded-height-fallback);
    height: max($screen-min-expanded-height, $screen-expanded-height); // dvh follows the browser bars on mobile
    width: u(500);
    flex-shrink: 0;
    transition: height 0.3s ease;
}

// Sits in the top shell's cutout, just above the screen's top edge.
// Tune bottom to move it up/down within the hole.
.pkd-screen-actions {
    position: absolute;
    z-index: 2;
    left: 50%;
    bottom: 100%;
    transform: translateX(-50%);
    margin-bottom: 4px;
    opacity: 1;
    // Same fade-in as the content: appears as the screen opens up.
    transition: opacity 0.3s ease 0.15s;
}

// Fade out quickly as the screen closes, and stop the buttons being clickable.
.pkd-screen-collapsed>.pkd-screen-actions {
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
}

.pkd-screen-collapsed {
    height: $screen-min-height;

}

.pkd-screen-fill {
    position: absolute;
    inset: calc(-1 * #{$screen-shell-overlap}) 0;
    background-color: rgb(187, 252, 246);
    transition: background-color 0.3s ease-in;
}

// Container for whatever is rendered on the screen. It only covers the root's
// own box (the gap between the shells), so content never renders in the parts
// of the fill that sit under the shells. Overflow x is clipped so content is cut
// off cleanly while supporting overlow y.
.pkd-screen-content {
    position: relative; // paints above .pkd-screen-fill
    height: 100%;
    overflow: hidden;
    overflow-y: auto;
    overscroll-behavior: contain; // scrolling the list never drags the page / triggers pull-to-refresh
    -webkit-overflow-scrolling: touch;
    // Always reserve room for the scrollbar (on both sides to keep content centred)
    // so the content doesn't reflow when the scrollbar appears mid-animation.
    scrollbar-gutter: stable both-edges;
    opacity: 1;
    // Fade in: slight delay so the content appears as the screen opens up.
    transition: opacity 0.3s ease 0.15s;

    // Scrollbar styling. Chrome/Safari/Edge use the ::-webkit-scrollbar rules below
    // (rounded thumb, exact width); Firefox falls back to the standard properties.
    $scrollbar-thumb: rgb(59, 63, 104);
    $scrollbar-thumb-hover: rgb(90, 95, 150);

    // Width = 2px gap + 8px thumb + 2px gap. Margins on the scrollbar itself are
    // ignored horizontally, so the gaps are transparent borders on the thumb (below).
    &::-webkit-scrollbar {
        width: 12px;
        background: transparent;
    }

    &::-webkit-scrollbar-track {
        background: transparent;
        margin-top: 4px;
        margin-bottom: 4px;
    }

    &::-webkit-scrollbar-thumb {
        background-color: $scrollbar-thumb; // the draggable area
        border-left: 2px solid transparent; // the 2px gap to the left of the thumb
        border-right: 2px solid transparent; // the 2px gap to the right of the thumb
        background-clip: padding-box; // keeps the colour out of the borders
        // +2px horizontal radius on every corner to offset the 2px side borders, so
        // the visible (padding-box) corners are a true 4px circle.
        border-radius: 6px / 4px;
    }

    &::-webkit-scrollbar-thumb:hover {
        background-color: $scrollbar-thumb-hover;
    }

    @supports not selector(::-webkit-scrollbar) {
        scrollbar-width: thin;
        scrollbar-color: $scrollbar-thumb transparent; // thumb, then track
    }
}


// Fade out quickly (no delay) as the screen closes, and stop it being clickable.
.pkd-screen-collapsed>.pkd-screen-content {
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
}

.pkd-screen-collapsed>.pkd-screen-fill {
    background-color: rgb(59, 63, 104);
    transition: background-color 1s ease-out;
}

// Keep this after the collapsed fill rule: same specificity, so the last one wins.
.pkd-screen-off>.pkd-screen-fill {
    background-color: rgb(0, 0, 0);
}
</style>
