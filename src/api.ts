import type { ApiError } from "./shared/api/types";
import { reactive } from "vue";
import { base, demo, request } from "./shared/api";
function saved(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") || [];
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
export function sessionSignal() {
  return sessionRequests.signal;
}
function clearSession() {
  sessionRequests.abort();
  sessionRequests = new AbortController();
  state.token = "";
  state.notice = "";
  state.wishlistBusy = false;
  state.wishlist = [];

  for (const storage of [sessionStorage, localStorage]) {
    storage.removeItem("access");
    storage.removeItem("checkoutAttempt");
  }
}

async function revoke(token: string) {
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

export async function api<T = unknown>(
  path: string,
  method = "GET",
  body?: unknown,
  headers: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<T> {
  const token = state.token;
  const { response, data } = await request(
    path,
    method,
    body,
    headers,
    token,
    signal ? AbortSignal.any([sessionSignal(), signal]) : sessionSignal(),
  );
  if (response.status === 401 && token === state.token && token) clearSession();
  if (!response.ok)
    throw Object.assign(
      Error(
        data?.detail || data?.message || "Request failed. Please try again.",
      ),
      {
        data,
        status: response.status,
        retryAfter: response.headers.get("Retry-After"),
      },
    ) satisfies ApiError;
  return data;
}
