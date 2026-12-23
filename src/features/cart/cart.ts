import type { CartEdit, CartResponse, CartLine } from "./cart.types";
import type { Product } from "../catalog/product.types";
import { requestError } from "../../shared/requestError";
import { watch } from "vue";
import { state, api, sessionSignal } from "../../api";
import { base, demo } from "../../shared/api";
const queuedReplacements = new Set<CartEdit>();
const staleCart =
  "Your cart changed elsewhere. Review the updated quantities before trying again.";
let cartQueue: Promise<unknown> = Promise.resolve();
let cartLoadPromise: Promise<void> | undefined;
let cartVersion = 0;

watch(
  () => state.token,
  (token) => {
    if (!token) {
      queuedReplacements.clear();
      clearCart();
    }
  },
  { flush: "sync" },
);
export function clearCart(ready = true) {
  cartVersion++;
  cartLoadPromise = undefined;
  state.cart = [];
  state.cartReady = ready;
  state.cartError = "";
}

export function withCart<T>(action: () => Promise<T>) {
  const token = state.token;
  const signal = sessionSignal();
  const next = cartQueue.then(() => {
    signal.throwIfAborted();
    if (token !== state.token)
      throw Error("Your session changed. Check your cart.");
    return action();
  });
  cartQueue = next.catch(() => {});
  return next;
}

function acceptCart(cart: CartResponse, version: number) {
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
    return acceptCart(await api<CartResponse>("/cart"), version);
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

function sameVariant(a: Product, b: Product) {
  return a.id === b.id && a.variantId === b.variantId;
}

function findLine(product: Product) {
  return state.cart.find((line) => sameVariant(line.product, product));
}

function advanceReplacements(product: Product, before: number, after: number) {
  for (const edit of queuedReplacements) {
    if (sameVariant(edit.product, product) && edit.expectedQuantity === before)
      edit.expectedQuantity = after;
  }
}

function saveDemoCart(
  product: Product,
  line: CartLine | undefined,
  quantity: number,
) {
  const items = state.cart.filter((item) => item !== line);
  if (quantity) items.push({ product, quantity });
  localStorage.setItem("demo-cart", JSON.stringify(items));
  state.cart = items;
}

function cartFailure(error: ReturnType<typeof requestError>) {
  if (error.status === 409) return staleCart;
  if (error.status === 422 || error instanceof RangeError)
    return "That quantity is unavailable. Check the current stock.";
  if (error.status || demo) return error.message;
  return "Cart update unconfirmed. We refreshed the cart. Check the quantity before trying again.";
}

async function writeCart(edit: CartEdit) {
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
        const cart = await api<CartResponse>(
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
    } catch (cause) {
      const error = requestError(cause);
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

function queueChange(product: Product, change: number, relative: boolean) {
  const edit: CartEdit = { product, change, relative };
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
    .catch((cause: unknown) => {
      const error = requestError(cause);
      if (error.name !== "AbortError") state.cartError = error.message;
    })
    .finally(() => {
      queuedReplacements.delete(edit);
      state.cartPending--;
    });
}

export const adjustCart = (product: Product, delta: number) =>
  queueChange(product, delta, true);
export const setQuantity = (product: Product, quantity: number) =>
  queueChange(product, quantity, false);
