<script setup>

import { Camera, CameraErrorCode, EncodingType } from '@capacitor/camera';

// 'photo' sends the picked image's webPath (usable as an <img src>).
// 'error' sends a message to show the user.
const emit = defineEmits(['photo', 'error']);

const CANCEL_CODES = [
    CameraErrorCode.TakePhotoCancelled,
    CameraErrorCode.ChooseMediaCancelled,
    CameraErrorCode.EditPhotoCancelled,
];

// Backing out of the camera or gallery throws; that isn't an error worth showing.
// (On web the error has no code, only a "User cancelled..." message.)
function isCancel(err) {
    return CANCEL_CODES.includes(err?.code) || /cancel/i.test(err?.message ?? '');
}

function handleError(err, fallback) {
    if (isCancel(err)) return;
    emit('error', err instanceof Error ? err.message : fallback);
}

async function selectPhoto() {
    try {
        const { results } = await Camera.chooseFromGallery({
            quality: 85,
        });
        const webPath = results[0]?.webPath;
        if (webPath) emit('photo', webPath);
    } catch (err) {
        handleError(err, 'Failed to choose image.');
    }
}

async function capturePhoto() {
    try {
        const status = await Camera.checkPermissions();
        if (status.camera !== 'granted') {
            const req = await Camera.requestPermissions({ permissions: ['camera'] });
            if (req.camera !== 'granted') {
                emit('error', 'Camera permission was denied.');
                return;
            }
        }

        const photo = await Camera.takePhoto({
            quality: 85,
            encodingType: EncodingType.JPEG,
            correctOrientation: true,
            saveToGallery: false,
            editable: 'no', // 'no' | 'in-app' | 'external'
        });

        if (photo.webPath) emit('photo', photo.webPath);
    } catch (err) {
        handleError(err, 'Failed to capture photo.');
    }
}

</script>

<!-- -------------------------------------------------- -->

<template>

    <div>
        <div @click="capturePhoto" class="pkd-menu-item" role="menuitem">Take photo</div>
        <div @click="selectPhoto" class="pkd-menu-item" role="menuitem">Upload image</div>
    </div>

</template>

<!-- -------------------------------------------------- -->

<style lang="scss" scoped>
.pkd-menu-item {
    text-align: center;
}
</style>
