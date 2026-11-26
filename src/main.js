import { createApp } from "vue";
import { createPinia } from "pinia";
import "./style.css";
import "./styles/main.scss";
import App from "./App.vue";
import router from "./router";
import { onUnauthorized } from "./api/client";
import { handleBackButton } from "./native/backButton";
import { useAuthStore } from "./stores/auth";

const app = createApp(App).use(createPinia());

// The login ended while the app was open, e.g. the token expired.
onUnauthorized(async () => {
  const auth = useAuthStore();
  if (auth.isLoggedIn) {
    await auth.endLogin();
    router.push({ name: "login", query: { redirect: router.currentRoute.value.fullPath } });
  }
});

handleBackButton(router);

app.use(router).mount("#app");
