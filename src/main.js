import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import { setRouteMeta } from "./seo";
import App from "./App.vue";
import Market from "./Market.vue";
import Customer from "./Customer.vue";
import "./style.css";
import "./commerce.css";

const routes = [
  ...["/", "/shop", "/product/:id", "/wishlist", "/cart"].map((path) => ({
    path,
    component: Market,
  })),
  ...[
    "/login",
    "/register",
    "/recover",
    "/reset",
    "/checkout",
    "/account",
    "/account/orders",
    "/orders/:id",
    "/info/:slug",
  ].map((path) => ({ path, component: Customer })),
  { path: "/:pathMatch(.*)*", redirect: "/shop" },
];

if (location.pathname === "/" && /^#\/(?![\\/])/.test(location.hash)) {
  const legacy = new URL(location.hash.slice(1), location.origin);
  if (legacy.pathname === "/reset" && legacy.searchParams.has("token")) {
    legacy.hash = legacy.search.slice(1);
    legacy.search = "";
  }
  if (legacy.origin === location.origin)
    history.replaceState(history.state, "", legacy.href);
}

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});
router.beforeEach((to) => {
  const id = to.path.match(/^\/product\/(\d+)-[^/]+\/?$/)?.[1];
  if (id) return { path: "/product/" + id, query: to.query, replace: true };
});
router.afterEach((to, from, failure) => {
  if (!failure) setRouteMeta(to);
});
createApp(App).use(router).mount("#app");
