import { api } from "../../api";
import { demo } from "../../shared/api";
const samples = [
  ["Vine tomatoes", "1ce93.png", "Vegetables"],
  ["Orchard apples", "9424a.png", "Fruit"],
  ["Fresh cauliflower", "b162a.png", "Vegetables"],
  ["Surjapur mango", "1b7b7.png", "Fruit"],
  ["Green lettuce", "c3d31.png", "Vegetables"],
  ["Eggplant", "fab02.png", "Vegetables"],
  ["Green chilli", "1171f.png", "Vegetables"],
  ["Fresh eggplant", "4c8e3.png", "Vegetables"],
].map(([name, file, category], i) => ({
  id: String(i + 1),
  name,
  category,
  price: 1499,
  currency: "USD",
  stock: 20,
  unit: "1 kg",
  images: ["/shopery/" + file],
  description: "Fresh seasonal produce, selected for your weekly shop.",
  reviews: [],
}));
export async function catalog(query) {
  if (!demo) return api("/products?" + new URLSearchParams(query));
  let items = samples.filter(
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
    ? samples.find((x) => x.id === id)
    : await api("/products/" + encodeURIComponent(id));
  if (!p) throw Error("Product unavailable.");
  return p;
}
