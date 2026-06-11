import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "../api";

interface User { id: string; email: string; name: string; }

export const useAuth = defineStore("auth", () => {
  const user = ref<User | null>(JSON.parse(localStorage.getItem("user") || "null"));

  function persist(token: string, u: User) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(u));
    user.value = u;
  }

  async function login(email: string, password: string) {
    const res = await api.post<{ token: string; user: User }>("/auth/login", { email, password });
    persist(res.token, res.user);
  }

  async function register(email: string, password: string, name: string) {
    const res = await api.post<{ token: string; user: User }>("/auth/register", { email, password, name });
    persist(res.token, res.user);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    user.value = null;
  }

  return { user, login, register, logout };
});
