import type { Product } from "../catalog/product.types";
import { useRouter, useRoute } from "vue-router";
import { state } from "../../api";
import { base } from "../../shared/api";
import { toggleWishlist } from "./wishlist";

export function useWishlist() {
  const router = useRouter(),
    route = useRoute();
  return function wish(p: Product) {
    if (base && !state.token)
      return router.push({ path: "/login", query: { next: route.fullPath } });
    toggleWishlist(p);
  };
}
