import type { Schemas } from "../../shared/api/types";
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
type Card = Pick<Schemas["Category"], "name"> & Partial<Schemas["Category"]>;
export async function categories(signal?: AbortSignal): Promise<Card[]> {
  if (demo)
    return [
      { name: "Fruit", image: { id: 1, url: "/home/fruit.webp" } },
      { name: "Vegetables", image: { id: 2, url: "/home/vegetables.webp" } },
    ];
  const rows = await api<(Schemas["Category"] | string)[]>(
    "/categories?view=cards",
    "GET",
    undefined,
    {},
    signal,
  );
  return Array.isArray(rows)
    ? rows.map((row) => (typeof row === "string" ? { name: row } : row))
    : [];
}
export async function product(id: string | number) {
  const p = demo
    ? (await demoProducts()).find((x) => x.id === String(id))
    : await api<Product>("/products/" + encodeURIComponent(id));
  if (!p) throw Error("Product unavailable.");
  return p;
}
