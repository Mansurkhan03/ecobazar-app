import { createRouter, createWebHistory } from "vue-router";
import { migrateLegacyLink } from "./legacy";
import { routes } from "./routes";
import { installGuards } from "./guards";
import { setRouteMeta } from "../shared/seo/meta";

migrateLegacyLink();
export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
});
installGuards(router);
router.afterEach((to, from, failure) => {
  if (!failure) setRouteMeta(to);
});
