import { ref } from "vue";

export function useVariants() {
  const choices = ref({});
  function selected(p) {
    const v =
      p?.variants?.find(
        (v) => v.id === choices.value[p.id] && v.stockQuantity > 0,
      ) ??
      p?.variants?.find((v) => v.stockQuantity > 0) ??
      p?.variants?.[0];
    return v
      ? {
          ...p,
          variantId: v.id,
          variantLabel: v.label,
          sku: v.sku,
          price: v.price,
          stock: v.stockQuantity,
          unit: v.unit,
        }
      : p;
  }
  return { choices, selected };
}
