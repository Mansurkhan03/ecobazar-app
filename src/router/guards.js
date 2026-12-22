import { watch } from "vue";
import { state } from "../api";

function login(to) {
  return { name: "login", query: { next: to.fullPath }, replace: true };
}

export function installGuards(router) {
  router.beforeEach((to) => {
    const id = to.params.id?.match(/^(\d+)-[^/]+$/)?.[1];
    if (to.name === "product" && id)
      return {
        name: "product",
        params: { id },
        query: to.query,
        hash: to.hash,
        replace: true,
      };
    const target = {
      name: to.name,
      params: to.params,
      query: to.query,
      hash: to.hash,
    };
    if (router.resolve(target).path !== to.path)
      return { ...target, replace: true };
    // Avoid downloading a protected route chunk just to redirect a guest.
    if (to.meta.requiresAuth && !state.token) return login(to);
  });
  // A session can expire while the page chunk is loading.
  router.beforeResolve((to) => {
    if (to.meta.requiresAuth && !state.token) return login(to);
  });
  watch(
    () => state.token,
    (token) => {
      const route = router.currentRoute.value;
      if (!token && route.meta.requiresAuth) router.replace(login(route));
    },
  );
}
