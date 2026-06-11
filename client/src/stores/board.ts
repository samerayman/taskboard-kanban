import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "../api";

export interface Card { id: string; title: string; description: string; position: number; columnId: string; }
export interface Column { id: string; title: string; position: number; cards: Card[]; }
export interface Board { id: string; title: string; columns: Column[]; }
export interface BoardSummary { id: string; title: string; }

export const useBoard = defineStore("board", () => {
  const boards = ref<BoardSummary[]>([]);
  const active = ref<Board | null>(null);

  async function loadBoards() {
    boards.value = await api.get<BoardSummary[]>("/boards");
  }

  async function createBoard(title: string) {
    await api.post("/boards", { title });
    await loadBoards();
  }

  async function openBoard(id: string) {
    active.value = await api.get<Board>(`/boards/${id}`);
  }

  async function addCard(columnId: string, title: string) {
    if (!active.value) return;
    const card = await api.post<Card>(`/boards/${active.value.id}/cards`, { columnId, title });
    active.value.columns.find((c) => c.id === columnId)?.cards.push(card);
  }

  async function deleteCard(card: Card) {
    if (!active.value) return;
    await api.del(`/boards/${active.value.id}/cards/${card.id}`);
    const col = active.value.columns.find((c) => c.id === card.columnId);
    if (col) col.cards = col.cards.filter((c) => c.id !== card.id);
  }

  // Optimistically move a card to a target column, then persist the new position.
  async function moveCard(card: Card, toColumnId: string, index: number) {
    if (!active.value) return;
    const from = active.value.columns.find((c) => c.id === card.columnId);
    const to = active.value.columns.find((c) => c.id === toColumnId);
    if (!from || !to) return;

    from.cards = from.cards.filter((c) => c.id !== card.id);
    card.columnId = toColumnId;
    to.cards.splice(index, 0, card);

    // Position = midpoint between neighbours so we never have to renumber siblings.
    const prev = to.cards[index - 1]?.position ?? 0;
    const next = to.cards[index + 1]?.position ?? prev + 2;
    card.position = (prev + next) / 2;

    await api.patch(`/boards/${active.value.id}/cards/${card.id}`, {
      columnId: toColumnId,
      position: card.position,
    });
  }

  return { boards, active, loadBoards, createBoard, openBoard, addCard, deleteCard, moveCard };
});
