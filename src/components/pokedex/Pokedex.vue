<script setup>

import { ref } from 'vue';
import { onMounted } from 'vue'
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import OuterShell from './OuterShell.vue';
import Screen from './Screen.vue';
import ContextMenu from './ContextMenu.vue';
import DropdownContents from './screen-ui/DropdownContents.vue';
import ScreenUI from './screen-ui/details.vue';

// import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

const screenOn = ref(false);
const screenExpanded = ref(false); // start collapsed, then on mount expand
const toggleScreen = (state = null) => {
    screenExpanded.value = state ?? !screenExpanded.value;
};

const auth = useAuthStore();
const router = useRouter();
const logOutError = ref('');

// The photo picked from the CAM menu (a webPath usable as an <img src>).
const photoUrl = ref(null);
const cameraError = ref('');

function onPhoto(webPath) {
    cameraError.value = '';
    photoUrl.value = webPath;
}

async function logOut() {
    logOutError.value = '';
    try {
        await auth.logout();
        await router.push({ name: 'login' });
    } catch (error) {
        logOutError.value = error.message;
    }
}
onMounted(async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    screenOn.value = true;
    await new Promise(resolve => setTimeout(resolve, 1100));
    toggleScreen(true);
})
</script>

<template>
    <div class="pkd-root">
        <p v-if="logOutError || cameraError" class="pkd-error" role="alert">{{ logOutError || cameraError }}</p>
        <OuterShell @toggle="toggleScreen" />
        <Screen :expanded="screenExpanded" :screenOn="screenOn">
            <template #actions>
                <div class="btn-row">
                    <ContextMenu :disabled="!screenExpanded">
                        <template #trigger>
                            <button class="btn btn-primary btn-sm">CAM</button>
                        </template>
                        <DropdownContents @photo="onPhoto" @error="cameraError = $event" />
                    </ContextMenu>
                    <button @click="logOut" class="btn btn-secondary btn-sm">Exit</button>
                </div>
            </template>
            <ScreenUI />
        </Screen>
        <OuterShell is-bottom @toggle="toggleScreen" />
        <!-- <div class="pkd-account">
            <button type="button" class="btn btn-sm btn-danger" @click="logOut">Log out</button>
            <p v-if="logOutError" role="alert">{{ logOutError }}</p>
        </div> -->
    </div>

</template>

<style lang="scss" scoped>
.pkd-root {
    // The one unit everything in the pokedex scales from (see styles/_pokedex.scss).
    // 1px at 500px wide or more; smaller on phones so the 500px design fits the width.
    // The 2px is #app's side borders.
    --u: min(1px, calc((100vw - 2px) / 500));
    display: flex;
    flex-direction: column;
    align-items: center;
    // Fill the viewport and centre the shells vertically: closed, they meet in the
    // middle of the screen; as the screen grows they move apart equally, the top shell
    // up and the bottom shell down, until they reach the edges (the expanded screen
    // height is exactly what's left of the viewport, see Screen.vue).
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    justify-content: center;
    // Keep the shells clear of the notch / punch-hole and gesture bar.
    padding-top: env(safe-area-inset-top, 0px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    position: relative;
}

// Floats over the top shell so a log out error doesn't push the layout off the screen.
.pkd-error {
    position: absolute;
    z-index: 3;
    top: env(safe-area-inset-top, 0px);
    left: 8px;
    right: 8px;
    padding: 4px 8px;
    background: #d83434;
    color: #fff;
    font-size: 14px;
}

.pkd-account {
    margin-top: 24px;
}

.btn-row {
    display: flex;
    gap: 4px;
}
</style>
