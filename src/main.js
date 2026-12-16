import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import App from "./App.vue";
import Market from "./Market.vue";
import Customer from "./Customer.vue";
import "./style.css";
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
createApp(App)
  .use(
    createRouter({
      history: createWebHashHistory(),
      routes,
      scrollBehavior: () => ({ top: 0 }),
    }),
  )
  .mount("#app");
import "./commerce.css";
