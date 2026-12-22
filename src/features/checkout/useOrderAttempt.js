import { api } from "../../api";
import { withCart, clearCart } from "../cart/cart";
import { money } from "../../shared/format/money";
import { paymeUrl } from "../orders/payment";
import { useRouter } from "vue-router";

export function useOrderAttempt({
  quote,
  promoInput,
  appliedCode,
  address,
  message,
  previousTotal,
  rejectPromo,
  requestQuote,
  invalidate,
  displayQuote,
  price,
}) {
  const router = useRouter();
  async function submit() {
    let attempt = sessionStorage.getItem("checkoutAttempt");
    if (!attempt) {
      attempt = JSON.stringify({
        key: crypto.randomUUID(),
        quoteId: quote.value.id,
        expectedTotal: quote.value.total,
        currency: quote.value.currency,
        promoCode: quote.value.promoCode || undefined,
      });
      sessionStorage.setItem("checkoutAttempt", attempt);
    }
    const pending = JSON.parse(attempt);
    try {
      const order = await withCart(() =>
        api(
          "/orders",
          "POST",
          {
            quoteId: pending.quoteId,
            expectedTotal: pending.expectedTotal,
            promoCode: pending.promoCode,
          },
          { "Idempotency-Key": pending.key },
        ),
      );
      sessionStorage.removeItem("checkoutAttempt");
      clearCart();
      if (paymeUrl(order) && !order.paymentTestMode)
        location.assign(paymeUrl(order));
      else router.push("/orders/" + encodeURIComponent(order.id));
    } catch (e) {
      if (rejectPromo(e)) {
        promoInput.value = pending.promoCode || "";
        if (address.value) await requestQuote();
        return;
      }
      if (
        e.status === 422 &&
        e.data?.violations?.some((v) => v.propertyPath === "deliveryZoneId")
      )
        invalidate();
      if (e.status !== 409) throw e;
      invalidate();
      if (e.data?.code === "PRICE_CHANGED" && e.data.quote) {
        const revised = e.data.quote;
        displayQuote(revised);
        appliedCode.value = promoInput.value = revised.promoCode || "";
        previousTotal.value = Number.isSafeInteger(pending.expectedTotal)
          ? money(pending.expectedTotal, pending.currency || revised.currency)
          : "";
        if (!previousTotal.value) message.value = e.data.message;
        return;
      }
      appliedCode.value = pending.promoCode || "";
      promoInput.value = appliedCode.value;
      await price();
      message.value =
        e.data?.detail ||
        "Checkout changed. Review the updated items, delivery and total before confirming again.";
    }
  }
  function resume() {
    if (sessionStorage.getItem("checkoutAttempt")) return submit();
  }
  return { submit, resume };
}
