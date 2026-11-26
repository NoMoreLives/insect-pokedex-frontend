<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const createAccount = ref(false);

const email = ref('');
const password = ref('');
const passwordConfirm = ref('');

const sending = ref(false);
const message = ref(auth.initError); // e.g. the server was down when the app opened
const errors = ref({}); // per field, from the API

function resetForm() {
    password.value = "";
    passwordConfirm.value = "";
    message.value = "";
    errors.value = {};
}
function showSignUp() {
    resetForm();
    createAccount.value = true;
}
function showLogIn() {
    resetForm();
    createAccount.value = false;
}

function tryLogIn() {
    return submit(() => auth.login(email.value, password.value));
}
function debugSkip() {
    return submit(async () => auth.debugLogin());
}
function trySignUp() {
    return submit(() => auth.register(email.value, password.value, passwordConfirm.value));
}

async function submit(action) {
    if (sending.value) {
        return;
    }
    sending.value = true;
    message.value = "";
    errors.value = {};

    try {
        await action();
        await router.replace(destination());
    } catch (error) {
        errors.value = error.errors ?? {};
        // Field errors are shown next to their field instead.
        message.value = Object.keys(errors.value).length ? "" : error.message;
    } finally {
        sending.value = false;
    }
}

// Back to the page they wanted, as long as it's inside this app.
function destination() {
    const redirect = route.query.redirect;
    return typeof redirect === 'string' && /^\/(?!\/)/.test(redirect) ? redirect : '/';
}
</script>

<template>
    <div class="login-outer-container">
        <h1 style="text-align:center;">Insect Pokedex</h1>
        <form class="login-inner-container" @submit.prevent="createAccount ? trySignUp() : tryLogIn()">
            <h2>{{ createAccount ? 'Sign up' : 'Login' }}</h2>
            <label for="email">Email:</label>
            <input type="email" id="email" ref="emailInput" name="email" v-model="email" autocomplete="username"
                required />
            <p v-if="errors.email" class="login-error" role="alert">{{ errors.email[0] }}</p>
            <label for="password">Password:</label>
            <input type="password" id="password" ref="passwordInput" name="password" v-model="password"
                :autocomplete="createAccount ? 'new-password' : 'current-password'"
                :minlength="createAccount ? 8 : undefined" required />
            <p v-if="errors.password" class="login-error" role="alert">{{ errors.password[0] }}</p>
            <label v-if="createAccount" for="password2">Password Confirm:</label>
            <input v-if="createAccount" type="password" id="password2" ref="passwordConfirmInput" name="password2"
                v-model="passwordConfirm" autocomplete="new-password" required />

            <p v-if="message" class="login-error" role="alert">{{ message }}</p>

            <div v-if="!createAccount" class="login-buttons">
                <button type="button" class="btn btn-primary" :disabled="sending" @click="debugSkip()">Debug</button>
                <button type="submit" class="btn btn-success" :disabled="sending">Login</button>
                <button type="button" class="btn btn-secondary" :disabled="sending" @click="showSignUp()">Sign
                    up</button>
            </div>
            <div v-else class="login-buttons">
                <button type="submit" class="btn btn-success" :disabled="sending">Create Account</button>
                <button type="button" class="btn btn-danger" :disabled="sending" @click="showLogIn()">Back</button>
            </div>
        </form>
    </div>

</template>

<style lang="scss" scoped>
.login-outer-container {
    display: flex;
    flex-direction: column;
    margin-top: 100px;
}

.login-inner-container {
    display: flex;
    flex-direction: column;
    border: 1px solid white;
    border-radius: 20px;
    padding: 32px;
    margin: auto;
    // 446px = 380px of content + padding + border; shrinks to fit phones.
    box-sizing: border-box;
    width: 100%;
    max-width: 446px;
}

.login-error {
    color: #d83434;
}

.btn:disabled {
    opacity: 0.6;
    cursor: default;
}

.login-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}
</style>