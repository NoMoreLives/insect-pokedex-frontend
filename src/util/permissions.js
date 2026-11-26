import { Camera } from "@capacitor/camera";

export async function ensureCameraPermission() {
  const status = await Camera.checkPermissions();

  if (status.camera === "granted") {
    return true;
  }

  if (status.camera === "denied") {
    // User previously permanently denied; direct them to Android App Settings
    return false;
  }

  const requested = await Camera.requestPermissions({
    permissions: ["camera"],
  });
  return requested.camera === "granted";
}
