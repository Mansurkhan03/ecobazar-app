import type { LocationQuery } from "vue-router";
import type { CatalogPage, Product } from "./product.types";
import { api } from "../../api";
import { demo } from "../../shared/api";
async function demoProducts() {
  if (import.meta.env.DEV) return (await import("../../demo/products")).samples;
  return [];
}
export async function catalog(params: LocationQuery) {
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) query[key] = String(value);
  if (!demo) return api<CatalogPage>("/products?" + new URLSearchParams(query));
  const items = (await demoProducts()).filter(
    (p) =>
      (!query.category || p.category === query.category) &&
      p.name.toLowerCase().includes((query.q || "").toLowerCase()),
  );
  if (query.sort === "price") items.sort((a, b) => a.price - b.price);
  return {
    items: items.slice(((+query.page || 1) - 1) * 12, (+query.page || 1) * 12),
    total: items.length,
  };
}
export const categories = () =>
  demo
    ? Promise.resolve(["Fruit", "Vegetables"])
    : api<string[]>("/categories");
export async function product(id: string | number) {
  const p = demo
    ? (await demoProducts()).find((x) => x.id === String(id))
    : await api<Product>("/products/" + encodeURIComponent(id));
  if (!p) throw Error("Product unavailable.");
  return p;
}
