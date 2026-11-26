import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { api, ApiError, setToken } from "../api/client";
import { clearToken, loadToken, saveToken } from "../native/tokenStorage";

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null);
  const isLoggedIn = computed(() => user.value !== null);

  // Why the login check couldn't be done, e.g. the server is down.
  const initError = ref("");
  let checked = false;
  let checking = null;

  /** Finds out whether the saved login is still good. Asks the server only once. */
  function init() {
    if (checked) {
      return Promise.resolve();
    }
    checking ??= check().finally(() => (checking = null));
    return checking;
  }

  async function check() {
    const token = await loadToken();
    if (!token) {
      setUser(null);
      return;
    }

    setToken(token);
    try {
      setUser((await api("/api/me")).data);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        throw error;
      }
      if (error.status === 401) {
        await endLogin();
      } else {
        // Not checked, so the next page change tries again.
        initError.value = error.message;
      }
    }
  }

  function setUser(newUser) {
    user.value = newUser;
    checked = true;
    initError.value = "";
  }

  async function startLogin({ data, token }) {
    setToken(token);
    await saveToken(token);
    setUser(data);
  }

  /** Forgets the login on this device. */
  async function endLogin() {
    setToken(null);
    setUser(null);
    await clearToken();
  }

  async function register(email, password, passwordConfirmation) {
    await startLogin(
      await api("/api/register", {
        method: "POST",
        body: { email, password, password_confirmation: passwordConfirmation },
      }),
    );
  }

  async function login(email, password) {
    await startLogin(await api("/api/login", { method: "POST", body: { email, password } }));
  }

  /** Skips the server: a pretend user, kept in memory only, for showing the UI. */
  function debugLogin() {
    setToken(null);
    setUser({ id: 0, email: "debug@example.com", debug: true });
  }

  async function logout() {
    if (user.value?.debug) {
      setUser(null);
      return;
    }
    try {
      await api("/api/logout", { method: "POST" });
    } catch (error) {
      // 401 = already logged out, which is what we wanted.
      if (error.status !== 401) {
        throw error;
      }
    }
    await endLogin();
  }

  return { user, isLoggedIn, initError, init, endLogin, register, login, debugLogin, logout };
});
