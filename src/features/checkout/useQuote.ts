import type { Quote } from "./checkout.types";
import type { ApiError } from "../../shared/api/types";
import { ref, computed } from "vue";
import { api } from "../../api";
import { withCart } from "../cart/cart";

export function useQuote() {
  const quote = ref<Quote | null>(),
    billing = ref<
      Partial<Record<"first" | "last" | "company" | "country" | "zip", string>>
    >({}),
    address = ref(""),
    zone = ref<number | "">(""),
    delivery = ref<number | "">(""),
    payment = ref(""),
    message = ref("");
  const previousTotal = ref<{ amount: number; currency: string } | null>(null);
  function invalidate() {
    previousTotal.value = null;
    quote.value = null;
    message.value = "";
    sessionStorage.removeItem("checkoutAttempt");
  }
  const promoInput = ref(""),
    appliedCode = ref(""),
    promoError = ref("");
  function rejectPromo(error: unknown) {
    if (!(error instanceof Error)) return false;
    const e = error as Partial<ApiError> & Error;
    if (!e.data?.code?.startsWith("promo_")) return false;
    invalidate();
    promoError.value = e.message;
    appliedCode.value = "";
    return true;
  }
  async function changePromo(remove = false) {
    invalidate();
    promoError.value = "";
    if (remove) promoInput.value = "";
    appliedCode.value = promoInput.value.trim();
    await price();
  }
  async function price() {
    try {
      await requestQuote();
    } catch (e) {
      if (!rejectPromo(e)) throw e;
      await requestQuote();
    }
  }
  async function requestQuote() {
    const next = await withCart(() =>
      api<Quote>("/checkout/quote", "POST", {
        address: [
          billing.value.first,
          billing.value.last,
          billing.value.company,
          address.value,
          billing.value.country,
          billing.value.zip,
        ]
          .filter(Boolean)
          .join(", "),
        deliveryZoneId: zone.value || undefined,
        delivery: delivery.value || undefined,
        payment: payment.value || undefined,
        promoCode: appliedCode.value || undefined,
      }),
    );
    previousTotal.value = null;
    displayQuote(next);
  }
  function displayQuote(next: Quote) {
    quote.value = next;
    zone.value = next.deliveryZoneId ?? zone.value;
    delivery.value = quote.value.delivery || "";
    payment.value = quote.value.payment || "";
  }
  const ready = computed(
    () =>
      !promoError.value &&
      !(!quote.value?.promoCode && promoInput.value.trim()) &&
      quote.value?.id &&
      quote.value.items?.length &&
      Number.isSafeInteger(quote.value.total) &&
      delivery.value &&
      payment.value,
  );
  function resetDelivery() {
    invalidate();
    delivery.value = "";
    payment.value = "";
  }
  function recalculate() {
    invalidate();
    return price();
  }
  return {
    quote,
    billing,
    zone,
    address,
    delivery,
    payment,
    message,
    previousTotal,
    promoInput,
    promoError,
    appliedCode,
    ready,
    resetDelivery,
    recalculate,
    invalidate,
    changePromo,
    price,
    rejectPromo,
    requestQuote,
    displayQuote,
  };
}
