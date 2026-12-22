import { ref } from "vue";
import { productOffer } from "./productOffer";
export function useVariants() {
  const choices = ref({});
  function selected(product) {
    return productOffer(product, choices.value[product?.id]);
  }
  return { choices, selected };
}
