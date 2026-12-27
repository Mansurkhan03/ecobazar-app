<script setup lang="ts">
import type { Quote } from "./checkout.types";
import { money } from "../../shared/format/money";

defineProps<{
  quote?: Quote | null;
  previousTotal?: { amount: number; currency: string } | null;
  busy: boolean;
  ready: boolean;
}>();
defineEmits(["confirm"]);
</script>
<template>
  <aside class="summary-box">
    <h2>{{ $tr("Order Summary") }}</h2>
    <div v-if="previousTotal && quote" class="price-change" role="alert">
      {{ $tr("Prices changed. Review the new total and confirm again.") }}
      <strong
        >{{ money(previousTotal.amount, previousTotal.currency) }} →
        {{ money(quote.total, quote.currency) }}</strong
      >
    </div>
    <div
      class="receipt-item"
      v-for="item in quote?.items"
      :key="item.variantId"
    >
      <img loading="lazy" v-if="item.imageUrl" :src="item.imageUrl" alt="" />
      <span
        >{{ item.title }} {{ item.variantLabel }}
        <small
          >{{ money(item.unitPrice, quote!.currency) }} ×
          {{ $num(item.quantity) }}</small
        ></span
      >
      <b>{{ money(item.lineTotal, quote!.currency) }}</b>
    </div>
    <slot />
    <p v-if="!quote">
      {{
        $tr("Delivery and payment options appear after checking your address.")
      }}
    </p>
    <template v-if="quote">
      <p>
        {{ $tr("Subtotal") }} <b>{{ money(quote.subtotal, quote.currency) }}</b>
      </p>
      <p v-if="quote.promoCode || quote.discountAmount" class="saving">
        {{ $tr("Discount (") }}{{ quote.promoCode }})
        <b>{{ money(-quote.discountAmount, quote.currency) }}</b>
      </p>
      <p v-if="quote.delivery">
        {{ $tr("Shipping") }}
        <b>{{ money(quote.shippingFee, quote.currency) }}</b>
      </p>
      <h2>{{ $tr("Total") }} {{ money(quote.total, quote.currency) }}</h2>
      <button :disabled="busy || !ready" @click="$emit('confirm')">
        {{ $tr("Confirm order") }}
      </button></template
    >
  </aside>
</template>
<style scoped>
.price-change {
  padding: 12px 14px;
  margin: 12px 0;
  color: #74420c;
  background: #fff6e4;
  border-left: 4px solid #c37614;
  border-radius: 6px;
  font-size: 14px;
}
.price-change strong,
.receipt-item small {
  display: block;
  margin-top: 4px;
}
.receipt-item {
  margin: 12px 0;
  flex-wrap: wrap;
}
.receipt-item span {
  flex: 1 1 120px;
  overflow-wrap: anywhere;
}
.receipt-item small {
  font-size: 13px;
  color: #595959;
}
</style>
