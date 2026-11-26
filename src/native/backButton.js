import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

/** Android's back button: go back a page, or leave the app when there is nothing to go back to. */
export function handleBackButton(router) {
  if (!Capacitor.isNativePlatform()) {
    return;
  }
  App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) {
      router.back();
    } else {
      App.minimizeApp();
    }
  });
}
