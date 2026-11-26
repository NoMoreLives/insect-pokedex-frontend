<script setup>
const props = defineProps({
    isBottom: Boolean,
})
const emit = defineEmits(['toggle'])
</script>

<template>
    <div class="pkd-outer-shell" :class="{ 'pkd-outer-shell-bottom': props.isBottom }" @click="emit('toggle')">
        <div class="pkd-border-ring-small-left"></div>
        <div class="pkd-border-ring-small-right"></div>
        <div class="pkd-border-ring-large-left"></div>
        <div class="pkd-border-ring-large-right"></div>
        <div class="pkd-shell-hole-outer"></div>
        <div class="pkd-shell-hole-inner"></div>


    </div>

</template>

<style lang="scss" scoped>
@use '../../styles/pokedex' as *;

.pkd-outer-shell {
    height: u($shell-height);
    width: u(500);
    flex-shrink: 0; // never let the flex column squash a shell
    border-radius: u(20) u(20) 0 0;
    position: relative;
    isolation: isolate;
    z-index: 1; // paint above the screen, which sits behind and shows through the holes
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
}

// The shell's red fill lives on a pseudo-element so a semicircular hole can be
// masked out of it (a child can't make its parent's background transparent).
// The hole is centred on the bottom edge. The content area of .pkd-shell-hole-inner
// has a radius of 80px (160px / 2), but the mask hole is deliberately a little
// larger (see $hole-radius below): the red fill then ends underneath the dark
// border, which hides the anti-aliased seam that would otherwise show as a red line.
.pkd-outer-shell::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background-color: red;
    border-radius: inherit;
    $hole-radius: u(84); // inner border edge is at 80 (design px); keep this a few px beyond it (the border is 40 wide)
    -webkit-mask-image: radial-gradient(circle $hole-radius at 50% 100%, transparent calc(#{$hole-radius} - 0.5px), #000 $hole-radius);
    mask-image: radial-gradient(circle $hole-radius at 50% 100%, transparent calc(#{$hole-radius} - 0.5px), #000 $hole-radius);
}

.pkd-outer-shell-bottom {
    rotate: 180deg;
}

@mixin pkd-ring {
    border: 2px solid rgb(0, 0, 0);
    position: absolute;
}

@mixin pkd-ring-small {
    $size: u(50);
    width: $size;
    height: $size;
}

@mixin pkd-ring-large {
    $size: u(120);
    width: $size;
    height: $size;
}

@mixin pkd-ring-left {
    border-top: 0;
    border-left: 0;
    left: 0;
    border-bottom-right-radius: 100%;
}

@mixin pkd-ring-right {
    right: 0;
    border-top: 0;
    border-right: 0;
    border-bottom-left-radius: 100%;
}


.pkd-border-ring-small-left {
    @include pkd-ring;
    @include pkd-ring-small;
    @include pkd-ring-left;
}

.pkd-border-ring-small-right {
    @include pkd-ring;
    @include pkd-ring-small;
    @include pkd-ring-right;
}

.pkd-border-ring-large-left {
    @include pkd-ring;
    @include pkd-ring-large;
    @include pkd-ring-left;
}

.pkd-border-ring-large-right {
    @include pkd-ring;
    @include pkd-ring-large;
    @include pkd-ring-right;
}

@mixin pkd-shell-hole {
    border-top-left-radius: 50% 100%;
    border-top-right-radius: 50% 100%;
    border-bottom: 0;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0;
}

.pkd-shell-hole-outer {
    $size: 240;
    width: u($size);
    height: u($size * 0.5);
    border: 2px solid rgb(184, 184, 184);
    @include pkd-shell-hole;
}

.pkd-shell-hole-inner {
    $size: 160;
    width: u($size);
    height: u($size * 0.5);
    border: u(40) solid rgb(34, 34, 34);
    background: transparent;
    @include pkd-shell-hole;
}
</style>