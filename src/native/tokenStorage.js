// Keeps the login token on the device. Android encrypts it with a key that never leaves the phone.
// In a desktop browser it is plain localStorage, which is fine for development only.

import { SecureStorage } from "@aparajita/capacitor-secure-storage";

const KEY = "login-token";

/** @returns {Promise<string|null>} */
export async function loadToken() {
  try {
    const token = await SecureStorage.get(KEY);
    return typeof token === "string" ? token : null;
  } catch (error) {
    // For example, the phone's encryption key was reset. Logging in again fixes it.
    console.warn("Could not read the saved login", error);
    return null;
  }
}

/** If this fails, the login still works until the app closes. */
export async function saveToken(token) {
  try {
    await SecureStorage.set(KEY, token);
  } catch (error) {
    console.warn("Could not save the login", error);
  }
}

export async function clearToken() {
  try {
    await SecureStorage.remove(KEY);
  } catch (error) {
    console.warn("Could not remove the saved login", error);
  }
}
