import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("../components/pokedex/Pokedex.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/Login.vue"),
      meta: { guestOnly: true },
    },
    {
      path: "/typography",
      name: "typography",
      component: () => import("../views/Typography.vue"),
    },
    // {
    //   path: '/about',
    //   name: 'about',
    //   // Lazy-loaded chunk
    //   component: () => import('../views/AboutView.vue')
    // }
  ],
});

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth && !to.meta.guestOnly) {
    return true;
  }

  const auth = useAuthStore();
  await auth.init();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: "login", query: to.path === "/" ? {} : { redirect: to.fullPath } };
  }
  if (to.meta.guestOnly && auth.isLoggedIn) {
    return { name: "home" };
  }
  return true;
});

export default router;
