export const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const demo = !base && import.meta.env.DEV;

export async function request(path, method, body, headers, token, signal) {
  if (!base) throw Error("This action requires a connected store API.");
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
  return { response, data };
}
