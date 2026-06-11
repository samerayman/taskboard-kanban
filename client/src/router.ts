import { createRouter, createWebHistory } from "vue-router";
import Login from "./views/Login.vue";
import Boards from "./views/Boards.vue";
import BoardView from "./views/BoardView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: Login },
    { path: "/", component: Boards },
    { path: "/boards/:id", component: BoardView },
  ],
});

// Simple route guard: bounce to /login if there is no token.
router.beforeEach((to) => {
  const authed = Boolean(localStorage.getItem("token"));
  if (!authed && to.path !== "/login") return "/login";
  if (authed && to.path === "/login") return "/";
});

export default router;
