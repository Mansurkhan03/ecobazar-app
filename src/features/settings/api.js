import { locale } from "../../shared/i18n";
import { base, demo } from "../../shared/api";
export async function publicSettings() {
  if (import.meta.env.DEV && demo)
    return (await import("../../demo/settings")).default;
  const res = await fetch(base + "/settings", {
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
    headers: { "Accept-Language": locale.value },
  });
  if (!res.ok) throw Error("Store settings unavailable.");
  const settings = await res.json();
  if (!settings?.storeName || !/^[A-Z]{3}$/.test(settings.currency))
    throw Error("Invalid settings.");
  return settings;
}
