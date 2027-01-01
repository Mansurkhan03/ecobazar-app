import type { LocationQuery } from "vue-router";
import type { CatalogPage, Product } from "./product.types";
import { api } from "../../api";
import { demo } from "../../shared/api";
async function demoProducts() {
  if (import.meta.env.DEV) return (await import("../../demo/products")).samples;
  return [];
}
export async function catalog(params: LocationQuery, signal?: AbortSignal) {
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) query[key] = String(value);
  if (!demo)
    return api<CatalogPage>(
      "/products?" + new URLSearchParams(query),
      "GET",
      undefined,
      {},
      signal,
    );
  const products = await demoProducts();
  const categoryCounts: Record<string, number> = {};
  for (const p of products)
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  const items = products.filter(
    (p) =>
      (!query.minRating ||
        ("rating" in p && p.rating >= Number(query.minRating))) &&
      (!query.category || p.category === query.category) &&
      (query.inStock !== "1" || p.stock > 0) &&
      (query.minPrice == null || p.price >= Number(query.minPrice)) &&
      (query.maxPrice == null || p.price <= Number(query.maxPrice)) &&
      p.name.toLowerCase().includes((query.q || "").trim().toLowerCase()),
  );
  if (query.sort === "price") items.sort((a, b) => a.price - b.price);
  return {
    categoryCounts,
    priceCeiling: Math.max(
      0,
      ...products.filter((p) => p.stock > 0).map((p) => p.price),
    ),
    items: items.slice(((+query.page || 1) - 1) * 12, (+query.page || 1) * 12),
    total: items.length,
  };
}
export const categories = (signal?: AbortSignal) =>
  demo
    ? Promise.resolve(["Fruit", "Vegetables"])
    : api<string[]>("/categories", "GET", undefined, {}, signal);
export async function product(id: string | number) {
  const p = demo
    ? (await demoProducts()).find((x) => x.id === String(id))
    : await api<Product>("/products/" + encodeURIComponent(id));
  if (!p) throw Error("Product unavailable.");
  return p;
}
