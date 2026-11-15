import { reactive } from "vue";
export const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const demo = !base && import.meta.env.DEV;
const photos = [
  "photo-1546094096-0df4bcaaa337",
  "photo-1560806887-1e4cd0b6cbd6",
  "photo-1582515073490-39981397c445",
  "photo-1519996529931-28324d5a630e",
  "photo-1459411621453-7b03977f4bfc",
  "photo-1582979512210-99b6a53386f9",
];
export const photo = (id, w = 540) =>
  "https://images.unsplash.com/" +
  id +
  "?auto=format&fit=crop&w=" +
  w +
  "&q=85";
const samples = [
  "Vine tomatoes",
  "Orchard apples",
  "Sweet carrots",
  "Mixed seasonal fruit",
  "Fresh broccoli",
  "Navel oranges",
].map((name, i) => ({
  id: String(i + 1),
  name,
  category: ["Vegetables", "Fruit"][i % 2],
  price: [349, 249, 195, 650, 299, 399][i],
  currency: "USD",
  stock: 20,
  unit: "1 kg",
  images: [photo(photos[i])],
  description: "Fresh seasonal produce, selected for your weekly shop.",
  reviews: [],
}));
function saved(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}
export const state = reactive({
  token: sessionStorage.getItem("access") || "",
  cart: demo ? saved("demo-cart") : [],
  wishlist: demo ? saved("demo-wishlist") : [],
  notice: "",
  busy: false,
});
export function clearSession() {
  state.token = "";
  sessionStorage.removeItem("access");
  sessionStorage.removeItem("checkoutAttempt");
  state.cart = [];
  state.wishlist = [];
}
export async function api(path, method = "GET", body, headers = {}) {
  if (!base) throw Error("This action requires a connected store API.");
  const token = state.token;
  const response = await fetch(base + path, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (response.status === 401 && token === state.token && token) clearSession();
  if (!response.ok)
    throw Object.assign(
      Error(
        data?.detail || data?.message || "Request failed. Please try again.",
      ),
      { data, status: response.status },
    );
  return data;
}
export const money = (minor, currency) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
    minor /
      10 **
        new Intl.NumberFormat(undefined, {
          style: "currency",
          currency,
        }).resolvedOptions().maximumFractionDigits,
  );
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
export async function sync() {
  if (base) {
    const token = state.token;
    const [cart, wishlist] = await Promise.all([
      api("/cart"),
      token ? api("/wishlist") : [],
    ]);
    if (token === state.token)
      Object.assign(state, { cart: cart.items, wishlist });
  }
}
export async function change(kind, p, quantity = 1) {
  if (state.busy) return;
  state.busy = true;
  try {
    if (kind === "wishlist") {
      const included = state.wishlist.some((x) => x.id === p.id);
      if (!demo) {
        await api(
          "/wishlist/" + encodeURIComponent(p.id),
          included ? "DELETE" : "PUT",
        );
        await sync();
      } else {
        state.wishlist = included
          ? state.wishlist.filter((x) => x.id !== p.id)
          : [...state.wishlist, p];
        localStorage.setItem("demo-wishlist", JSON.stringify(state.wishlist));
      }
      state.notice = included ? "Removed from wishlist." : "Saved to wishlist.";
    } else {
      if (quantity > p.stock || quantity < 0 || !Number.isInteger(quantity))
        throw Error("Choose an available quantity.");
      if (!demo) {
        await api("/cart/items/" + encodeURIComponent(p.id), "PUT", {
          quantity,
        });
        await sync();
      } else {
        state.cart = state.cart.filter((x) => x.product.id !== p.id);
        if (quantity) state.cart.push({ product: p, quantity });
        localStorage.setItem("demo-cart", JSON.stringify(state.cart));
      }
      state.notice = "Cart updated.";
    }
  } catch (e) {
    state.notice = e.message;
  } finally {
    state.busy = false;
  }
}
