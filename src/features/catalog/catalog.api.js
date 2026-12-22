import { api } from "../../api";
import { demo } from "../../shared/api";
async function demoProducts() {
  if (import.meta.env.DEV) return (await import("../../demo/products")).samples;
  return [];
}
export async function catalog(query) {
  if (!demo) return api("/products?" + new URLSearchParams(query));
  let items = (await demoProducts()).filter(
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
  demo ? Promise.resolve(["Fruit", "Vegetables"]) : api("/categories");
export async function product(id) {
  const p = demo
    ? (await demoProducts()).find((x) => x.id === id)
    : await api("/products/" + encodeURIComponent(id));
  if (!p) throw Error("Product unavailable.");
  return p;
}
