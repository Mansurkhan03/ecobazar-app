import { reactive } from "vue";
export const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const demo = !base && import.meta.env.DEV;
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
  wishlistBusy: false,
  cartPending: 0,
  cartReady: demo,
  cartError: "",
});
let sessionRequests = new AbortController();

function clearSession() {
  sessionRequests.abort();
  sessionRequests = new AbortController();
  state.token = "";
  state.notice = "";
  state.wishlistBusy = false;
  state.wishlist = [];
  queuedReplacements.clear();
  clearCart();
  for (const storage of [sessionStorage, localStorage]) {
    storage.removeItem("access");
    storage.removeItem("checkoutAttempt");
  }
}

async function revoke(token) {
  try {
    const response = await fetch(base + "/auth/logout", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, Accept: "application/json" },
      keepalive: true,
      signal: AbortSignal.timeout(4000),
    });
    return response.ok || response.status === 401;
  } catch {
    return false;
  }
}

export async function logout() {
  let confirmation;
  try {
    confirmation = revoke(state.token);
  } finally {
    clearSession();
  }
  const { signal } = sessionRequests;
  if (!(await confirmation) && !signal.aborted && !state.token)
    state.notice =
      "Signed out on this device. Server sign-out could not be confirmed.";
}

export async function api(path, method = "GET", body, headers = {}) {
  if (!base) throw Error("This action requires a connected store API.");
  const token = state.token;
  const { signal } = sessionRequests;
  const response = await fetch(base + path, {
    method,
    signal,
    credentials: "include",
    cache: token || path === "/cart" ? "no-store" : "default",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  signal.throwIfAborted();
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
const queuedReplacements = new Set();
const staleCart =
  "Your cart changed elsewhere. Review the updated quantities before trying again.";
let cartQueue = Promise.resolve();
let cartLoadPromise;
let cartVersion = 0;

export function clearCart(ready = true) {
  cartVersion++;
  cartLoadPromise = undefined;
  state.cart = [];
  state.cartReady = ready;
  state.cartError = "";
}

export function withCart(action) {
  const token = state.token;
  const { signal } = sessionRequests;
  const next = cartQueue.then(() => {
    signal.throwIfAborted();
    if (token !== state.token)
      throw Error("Your session changed. Check your cart.");
    return action();
  });
  cartQueue = next.catch(() => {});
  return next;
}

function acceptCart(cart, version) {
  if (version !== cartVersion) return false;
  if (!Array.isArray(cart?.items)) throw Error("Missing cart confirmation.");
  for (const line of cart.items) {
    if (line.variantId != null) line.product.variantId = line.variantId;
  }
  state.cart = cart.items;
  state.cartReady = true;
  return true;
}

async function readCart() {
  const version = cartVersion;
  try {
    return acceptCart(await api("/cart"), version);
  } catch {
    if (version === cartVersion) {
      state.cartReady = false;
      state.cartError =
        "Could not refresh the cart. Check your connection and retry.";
    }
    return false;
  }
}

export function loadCart() {
  if (!base) return;
  if (cartLoadPromise) return cartLoadPromise;
  state.cartPending++;
  const load = withCart(async () => {
    if (await readCart()) state.cartError = "";
  }).finally(() => {
    if (cartLoadPromise === load) cartLoadPromise = undefined;
    state.cartPending--;
  });
  cartLoadPromise = load;
  return load;
}

function sameVariant(a, b) {
  return a.id === b.id && a.variantId === b.variantId;
}

function findLine(product) {
  return state.cart.find((line) => sameVariant(line.product, product));
}

function advanceReplacements(product, before, after) {
  for (const edit of queuedReplacements) {
    if (sameVariant(edit.product, product) && edit.expectedQuantity === before)
      edit.expectedQuantity = after;
  }
}

function saveDemoCart(product, line, quantity) {
  const items = state.cart.filter((item) => item !== line);
  if (quantity) items.push({ product, quantity });
  localStorage.setItem("demo-cart", JSON.stringify(items));
  state.cart = items;
}

function cartFailure(error) {
  if (error.status === 409) return staleCart;
  if (error.status === 422 || error instanceof RangeError)
    return "That quantity is unavailable. Check the current stock.";
  if (error.status || demo) return error.message;
  return "Cart update unconfirmed. We refreshed the cart. Check the quantity before trying again.";
}

async function writeCart(edit) {
  const { product, change, relative } = edit;
  if (!state.cartReady) {
    if (!(await readCart())) return;
    state.cartError = "";
  }
  const version = ++cartVersion;
  for (let attempt = 0; ; attempt++) {
    const line = findLine(product);
    const expectedQuantity = line?.quantity ?? 0;
    if (!relative && edit.expectedQuantity !== expectedQuantity) {
      state.cartError = staleCart;
      return;
    }
    const quantity = relative ? expectedQuantity + change : change;
    try {
      if (
        !Number.isSafeInteger(quantity) ||
        quantity < (relative ? 1 : 0) ||
        (quantity > 0 && quantity > (line?.product.stock ?? product.stock))
      )
        throw new RangeError();
      if (demo) {
        saveDemoCart(product, line, quantity);
      } else {
        const cart = await api(
          "/cart/items/" + encodeURIComponent(product.id),
          "PUT",
          {
            quantity,
            variantId: product.variantId,
            expectedQuantity,
          },
        );
        if (!acceptCart(cart, version)) return;
      }
      advanceReplacements(product, expectedQuantity, quantity);
      return true;
    } catch (error) {
      if (version !== cartVersion) {
        if (error.status === 401)
          state.cartError =
            "Your session expired. Sign in again to check your cart.";
        return;
      }
      if (!demo && !(await readCart())) return;
      if (relative && error.status === 409 && attempt < 2) continue;
      state.cartError = cartFailure(error);
      return;
    }
  }
}

function queueChange(product, change, relative) {
  const edit = { product, change, relative };
  if (!relative) {
    edit.expectedQuantity = findLine(product)?.quantity ?? 0;
    queuedReplacements.add(edit);
  }
  const first = state.cartPending === 0;
  state.cartPending++;
  return withCart(async () => {
    const saved = await writeCart(edit);
    if (saved && first) state.cartError = "";
  })
    .catch((error) => {
      if (error.name !== "AbortError") state.cartError = error.message;
    })
    .finally(() => {
      queuedReplacements.delete(edit);
      state.cartPending--;
    });
}

export const adjustCart = (product, delta) => queueChange(product, delta, true);
export const setQuantity = (product, quantity) =>
  queueChange(product, quantity, false);

async function loadWishlist() {
  const token = state.token;
  const wishlist = token ? await api("/wishlist") : [];
  if (token === state.token) state.wishlist = wishlist;
}
export async function sync() {
  if (base) await Promise.all([loadCart(), loadWishlist()]);
}

export async function toggleWishlist(p) {
  if (state.wishlistBusy) return;
  const { signal } = sessionRequests;
  state.wishlistBusy = true;
  try {
    const included = state.wishlist.some((x) => x.id === p.id);
    if (!demo) {
      await api(
        "/wishlist/" + encodeURIComponent(p.id),
        included ? "DELETE" : "PUT",
      );
      await loadWishlist();
    } else {
      state.wishlist = included
        ? state.wishlist.filter((x) => x.id !== p.id)
        : [...state.wishlist, p];
      localStorage.setItem("demo-wishlist", JSON.stringify(state.wishlist));
    }
    if (!signal.aborted)
      state.notice = included ? "Removed from wishlist." : "Saved to wishlist.";
  } catch (e) {
    if (!signal.aborted) state.notice = e.message;
  } finally {
    if (!signal.aborted) state.wishlistBusy = false;
  }
}
