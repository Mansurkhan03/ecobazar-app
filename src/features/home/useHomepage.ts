import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { api } from "../../api";
import { demo } from "../../shared/api";
import { locale, tr } from "../../shared/i18n";
import type { Schemas } from "../../shared/api/types";
import { useResource } from "../../shared/composables/useResource";
import { categories, catalog } from "../catalog/catalog.api";
import { productOffer } from "../catalog/productOffer";
type Page = Schemas["HomePage"];
type Row = Schemas["HomeEntry"];
type Product = Schemas["Product"];
async function loadPage(offline: boolean, signal: AbortSignal) {
  const page: Page = offline
    ? { items: [] }
    : await api<Page>("/homepage", "GET", undefined, {}, signal);
  if (page?.sections) return page;
  // Older servers expose only the ordinary catalog. Never infer sales or deals.
  const result = await catalog({}, signal);
  const products = result.items || [];
  return {
    items: Array.isArray(page?.items) ? page.items : [],
    sections: offline
      ? {
          popular: products.slice(0, 10),
          featured: products.slice(-5),
          affordable: products
            .map((p) => productOffer(p))
            .filter((p) => p.stock > 0)
            .sort((a, b) => a.price - b.price)
            .slice(0, 7),
        }
      : { new: products },
  } as Page;
}
export function useHomepage() {
  const now = ref(Date.now());
  const home = useResource(() => demo, loadPage);
  const cats = useResource(
    () => demo,
    (_, signal) => categories(signal),
  );
  let offset = 0;
  watch(home.data, (page) => {
    offset = page?.serverTime ? page.serverTime * 1000 - Date.now() : 0;
    now.value = Date.now() + offset;
  });
  const entries = computed(() =>
    (home.data.value?.items || [])
      .filter(
        (row) =>
          (!row.endsAt || row.endsAt > now.value / 1000) &&
          (!row.promo?.expiresAt ||
            row.promo.expiresAt >= Math.floor(now.value / 1000)),
      )
      .map((row) => {
        const copy = row.translations?.[locale.value];
        return {
          ...row,
          title: copy?.title || row.translations?.en?.title || tr(row.title),
          body: copy?.body || tr(row.body),
          buttonText: copy?.buttonText || row.buttonText,
        };
      }),
  );
  const list = (...kinds: string[]) =>
    computed(() => entries.value.filter((r) => kinds.includes(r.kind)));
  const cards = computed(() => {
    const all = cats.data.value || [];
    if (!home.data.value?.curatedCategories)
      return all
        .filter((c) => c.isFeatured !== false)
        .slice(0, 12)
        .map((c) => ({ category: c, entry: undefined as Row | undefined }));
    return entries.value
      .filter((e) => e.kind === "category")
      .flatMap((entry) => {
        const category = all.find((c) => c.id === entry.categoryId);
        return category ? [{ category, entry }] : [];
      });
  });
  const products = computed(() => {
    const sections = home.data.value?.sections || {};
    function picks(key: string) {
      const rows = entries.value.filter((r) => r.kind === key);
      return (sections[key] || []).flatMap((product: Product) => {
        const entry = rows.find((row) => row.productId === product.id);
        if (!demo && (key === "featured" || key === "deal") && !entry)
          return [];
        return [{ product, entry }];
      });
    }
    return Object.fromEntries(
      ["popular", "featured", "deal", "new", "rated", "affordable"].map(
        (key) => [key, picks(key)],
      ),
    );
  });
  function reload() {
    home.reload();
    cats.reload();
  }
  let timer: number;
  function refresh() {
    now.value = Date.now() + offset;
    if (document.visibilityState === "visible") reload();
  }
  onMounted(() => {
    if (demo) return;
    timer = window.setInterval(() => {
      now.value = Date.now() + offset;
      if (
        home.data.value?.nextChange &&
        home.data.value.nextChange <= now.value / 1000 &&
        document.visibilityState === "visible"
      )
        home.reload();
    }, 1000);
    document.addEventListener("visibilitychange", refresh);
  });
  onUnmounted(() => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
  });
  return {
    products,
    cards,
    reload,
    error: computed(() => home.error.value || cats.error.value),
    ready: computed(() => !!home.data.value && !cats.busy.value),
    managed: computed(
      () => !demo && home.data.value?.curatedCategories !== undefined,
    ),
    slides: list("hero", "slide"),
    sides: list("side", "banner"),
    seasons: list("season", "seasonal"),
    gallery: list("gallery"),
    campaigns: list("campaign"),
    news: list("news"),
    reviews: list("testimonial"),
  };
}
