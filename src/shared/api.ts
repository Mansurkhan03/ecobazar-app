import { releaseHeaders, report } from "./monitoring";
import { locale } from "./i18n";
export const base: string = (import.meta.env.VITE_API_URL || "").replace(
  /\/$/,
  "",
);
export const demo = !base && import.meta.env.DEV;

export async function request(
  path: string,
  method: string,
  body: unknown,
  headers: Record<string, string>,
  token: string,
  signal: AbortSignal,
) {
  if (!base) throw Error("This action requires a connected store API.");
  const response = await fetch(base + path, {
    method,
    signal,
    credentials: "include",
    cache: token || path === "/cart" ? "no-store" : "default",
    headers: {
      ...releaseHeaders,
      Accept: "application/json",
      "Accept-Language": locale.value,
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch((error) => {
    if (!signal.aborted) report("network");
    throw error;
  });
  const data: unknown = await response.json().catch(() => null);
  signal.throwIfAborted();
  return { response, data };
}
