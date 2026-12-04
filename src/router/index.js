import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import ArticleDetailView from "../views/ArticleDetailView.vue";
import StatsView from "../views/StatsView.vue";

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView,
    meta: { title: "Folio — Лента публикаций" },
  },
  {
    path: "/articles/:id",
    name: "article-detail",
    component: ArticleDetailView,
    meta: { title: "Статья — Folio" },
  },
  {
    path: "/stats",
    name: "stats",
    component: StatsView,
    meta: { title: "Статистика — Folio" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: "smooth" };
    }
    return { top: 0 };
  },
});

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title;
  }
});

export default router;
