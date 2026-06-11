<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../stores/auth";

const auth = useAuth();
const router = useRouter();

const mode = ref<"login" | "register">("login");
const email = ref("demo@taskboard.dev");
const password = ref("password123");
const name = ref("");
const error = ref("");

async function submit() {
  error.value = "";
  try {
    if (mode.value === "login") await auth.login(email.value, password.value);
    else await auth.register(email.value, password.value, name.value);
    router.push("/");
  } catch (e) {
    error.value = (e as Error).message;
  }
}
</script>

<template>
  <div class="auth-card">
    <h2>{{ mode === "login" ? "Welcome back" : "Create account" }}</h2>
    <input v-if="mode === 'register'" v-model="name" placeholder="Name" />
    <input v-model="email" placeholder="Email" type="email" />
    <input v-model="password" placeholder="Password" type="password" @keyup.enter="submit" />
    <p v-if="error" class="error">{{ error }}</p>
    <button @click="submit">{{ mode === "login" ? "Log in" : "Sign up" }}</button>
    <button class="ghost" @click="mode = mode === 'login' ? 'register' : 'login'">
      {{ mode === "login" ? "Need an account? Sign up" : "Have an account? Log in" }}
    </button>
  </div>
</template>
