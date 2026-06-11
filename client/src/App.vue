<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuth } from "./stores/auth";

const auth = useAuth();
const router = useRouter();

function logout() {
  auth.logout();
  router.push("/login");
}
</script>

<template>
  <nav class="nav" v-if="auth.user">
    <strong @click="router.push('/')" style="cursor: pointer">📋 TaskBoard</strong>
    <div>
      <span style="margin-right: 12px; color: var(--muted)">{{ auth.user.name }}</span>
      <button class="ghost" @click="logout">Log out</button>
    </div>
  </nav>
  <router-view />
</template>
