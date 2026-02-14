import { createRouter, createWebHistory } from "vue-router";
import HomePage from "@/features/catalog/CatalogPage.vue";
import WatchPage from "@/features/watch/WatchPage.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomePage
    },
    {
      path: "/watch",
      name: "watch",
      component: WatchPage
    }
  ],
  scrollBehavior() {
    return { top: 0 };
  }
});

export default router;
