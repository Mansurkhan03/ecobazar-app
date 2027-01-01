import { computed, onMounted, onUnmounted, ref } from "vue";
import { api } from "../../api";
import { demo } from "../../shared/api";
import type { Schemas } from "../../shared/api/types";
import { useResource } from "../../shared/composables/useResource";
export function useHomepage() {
  const now = ref(Date.now());
  const { data, error, reload } = useResource(
    () => demo,
    async (offline, signal) => {
      if (offline) return [];
      const result = await api<Schemas["HomePage"]>(
        "/homepage",
        "GET",
        undefined,
        {},
        signal,
      );
      return Array.isArray(result?.items) ? result.items : [];
    },
  );
  let timer: number;
  function refresh() {
    now.value = Date.now();
    if (document.visibilityState === "visible" && !demo) reload();
  }
  onMounted(() => {
    if (demo) return;
    timer = window.setInterval(() => (now.value = Date.now()), 1000);
    document.addEventListener("visibilitychange", refresh);
  });
  onUnmounted(() => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
  });
  const entries = computed(() =>
    (data.value || []).filter(
      (row) =>
        !row.promo?.expiresAt ||
        row.promo.expiresAt >= Math.floor(now.value / 1000),
    ),
  );
  const list = (kind: string) =>
    computed(() => entries.value.filter((row) => row.kind === kind));
  const slot = (kind: string) =>
    computed(() => entries.value.find((row) => row.kind === kind && row.promo));
  return {
    error,
    reload,
    hero: slot("hero"),
    side: slot("side"),
    season: slot("season"),
    news: list("news"),
    reviews: list("testimonial"),
    campaigns: list("campaign"),
  };
}
