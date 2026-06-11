<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useBoard } from "../stores/board";

const store = useBoard();
const newTitle = ref("");

onMounted(() => store.loadBoards());

async function create() {
  if (!newTitle.value.trim()) return;
  await store.createBoard(newTitle.value.trim());
  newTitle.value = "";
}
</script>

<template>
  <div class="container">
    <h1>Your boards</h1>
    <div style="display: flex; gap: 8px; max-width: 420px; margin-bottom: 16px">
      <input v-model="newTitle" placeholder="New board title" @keyup.enter="create" />
      <button @click="create">Add</button>
    </div>
    <div>
      <router-link v-for="b in store.boards" :key="b.id" class="board-tile" :to="`/boards/${b.id}`">
        {{ b.title }}
      </router-link>
      <p v-if="!store.boards.length" style="color: var(--muted)">No boards yet — create one above.</p>
    </div>
  </div>
</template>
