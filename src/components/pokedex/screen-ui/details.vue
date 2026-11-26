<script setup>
import { ref } from 'vue';

// import imgUrl from './assets/icons/camera.png'

const foundList = ref([
    { uuid: '1', name: 'Butterfly', found: true },
    { uuid: '2', name: 'Beetle', found: false },
    { uuid: '3', name: 'Dragonfly', found: true },
    { uuid: '4', name: 'Ladybug', found: false },
    { uuid: '5', name: 'Grasshopper', found: true },
]);

const selectedInsect = ref(null);

function selectInsect(item) {
    if (item.uuid === selectedInsect.value?.uuid) {
        selectedInsect.value = null;
        return;
    }
    selectedInsect.value = item;
}

</script>

<template>
    <div>
        <!-- <img :src="imgUrl" /> -->
        <Transition name="pkd-details">
            <div v-if="selectedInsect !== null" class="pkd-selected-insect-container border border-radius-1">
                <div class="pkd-details-col-1">
                    <div class="text-sm text-blue">Garden Route</div>
                </div>
                <div class="pkd-details-col-2">
                    <div class="pkd-summary-wrapper">
                        <div class="text-sm pkd-summary-title">
                            Trainer: <span class="text-blue">Dylan du Toit</span>
                        </div>
                        <div class="text-sm pkd-summary-title">
                            Obtained: <span class="text-blue">13</span>
                        </div>
                        <div class="anchor-down"></div>
                        <div class="pkd-summary-text">
                            <span class="text-blue">NO. 321</span>
                            <span class="text-blue">*named name*</span>
                        </div>
                        <div class="pkd-summary-text">
                            <span class="text-blue">*species simple name*</span>
                        </div>
                        <div class="pkd-summary-text">
                            <span class="text-blue">TYPE</span>
                            <span style="margin-top: auto; margin-bottom: auto;"
                                class="badge badge-primary badge-sm">*genus type badge*</span>
                        </div>
                        <div class="pkd-summary-text">
                            <span class="text-blue">SIZE</span>
                            <span class="text-blue">*x by y*</span>
                        </div>
                        <div class="pkd-summary-text">
                            <span class="text-blue">WEIGHT</span>
                            <span class="text-blue">*avg weight*</span>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>

        <div class="pkd-insect-list">
            <div @click="selectInsect(insect)" v-for="insect in foundList" :key="insect.uuid"
                class="pkd-insect-select-block"
                :class="{ 'pkd-selected-insect-block': selectedInsect?.uuid === insect.uuid }">
                {{ insect.name }}
            </div>
        </div>

    </div>

</template>

<style lang="scss" scoped>
.pkd-selected-insect-container {
    color: #fff;
    width: 100%;
    height: 200px;
    background-color: #1ce9ff;
    display: flex;
}

.pkd-details-col-1 {
    width: 40%;
    height: 100%;
    margin: 4px;
}



.pkd-details-col-2 {
    flex-grow: 1;
}

// <Transition name="pkd-details"> classes. Vue adds/removes these on the
// .pkd-selected-insect-container element as its v-if toggles.
.pkd-details-enter-active,
.pkd-details-leave-active {
    overflow: hidden; // clip the content while the height is animating
    transition: height 0.3s ease, opacity 0.3s ease;
}

// Start of the enter / end of the leave: collapsed and invisible.
// (The "to" state of the enter is the element's normal 200px height, opacity 1.)
.pkd-details-enter-from,
.pkd-details-leave-to {
    height: 0;
    opacity: 0;
}

.pkd-insect-list {
    // Grid (not flex) so a partial last row stays in the same columns as the rows
    // above it, instead of being re-centred by justify-content.
    display: grid;
    grid-template-columns: repeat(auto-fill, 100px);
    justify-content: space-evenly;
    gap: 10px;
    margin-top: 10px;
}

.pkd-insect-select-block {
    width: 100px;
    height: 100px;
    background-color: green;
}

.pkd-selected-insect-block {
    background-color: red;
}

.pkd-summary-wrapper {
    display: flex;
    flex-direction: column;
    height: 100%;
    margin-left: 4px;
    margin-right: 4px;
}

.pkd-summary-title {
    text-transform: uppercase;
}



.anchor-down {
    margin-top: auto;
}

.pkd-summary-text>span {
    white-space: nowrap;
}

.pkd-summary-text {

    display: flex;
    border-bottom: 1px solid white;
    width: 100%;
}

.pkd-summary-text>span:nth-child(1) {}

.pkd-summary-text>span:nth-child(2) {
    margin-left: auto;
}

.pkd-summary-text:last-child {
    margin-bottom: 4px;
}
</style>