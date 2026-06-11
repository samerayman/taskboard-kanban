<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { useBoard, type Card } from "../stores/board";

const route = useRoute();
const store = useBoard();

// Tracks the card currently being dragged and which column is hovered.
const dragging = ref<Card | null>(null);
const dragOverCol = ref<string | null>(null);
const newCardFor = ref<string | null>(null);
const newCardText = ref("");

onMounted(() => store.openBoard(route.params.id as string));

function onDrop(columnId: string) {
  if (dragging.value) {
    const target = store.active?.columns.find((c) => c.id === columnId);
    store.moveCard(dragging.value, columnId, target?.cards.length ?? 0);
  }
  dragging.value = null;
  dragOverCol.value = null;
}

async function addCard(columnId: string) {
  if (!newCardText.value.trim()) return;
  await store.addCard(columnId, newCardText.value.trim());
  newCardText.value = "";
  newCardFor.value = null;
}
</script>

<template>
  <div class="container" v-if="store.active">
    <h1>{{ store.active.title }}</h1>
    <div class="columns">
      <div
        v-for="col in store.active.columns"
        :key="col.id"
        class="column"
      >
        <h3>{{ col.title }} · {{ col.cards.length }}</h3>

        <div
          class="dropzone"
          :class="{ 'drag-over': dragOverCol === col.id }"
          style="min-height: 40px"
          @dragover.prevent="dragOverCol = col.id"
          @dragleave="dragOverCol = null"
          @drop="onDrop(col.id)"
        >
          <div
            v-for="card in col.cards"
            :key="card.id"
            class="card"
            draggable="true"
            @dragstart="dragging = card"
          >
            <span>{{ card.title }}</span>
            <span class="x" @click="store.deleteCard(card)">✕</span>
          </div>
        </div>

        <div v-if="newCardFor === col.id" style="margin-top: 8px">
          <input v-model="newCardText" placeholder="Card title" @keyup.enter="addCard(col.id)" autofocus />
        </div>
        <button v-else class="ghost" style="margin-top: 6px" @click="newCardFor = col.id">+ Add card</button>
      </div>
    </div>
  </div>
</template>
