import { computed } from "vue";
import { store } from "../settings/useStoreSettings";
import { state } from "../../api";
export const cartCurrency = computed(() => {
  const currency = store.currency || state.cart[0]?.product.currency;
  return state.cart.every((item) => item.product.currency === currency)
    ? currency
    : null;
});
