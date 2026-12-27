<script setup lang="ts">
import { useOrderTracking } from "./useOrderTracking";
import { useRoute } from "vue-router";

import { money } from "../../shared/format/money";
import { paymentState, paymeUrl } from "./payment";
import PagePanel from "../../shared/ui/PagePanel.vue";
import OrderService from "./OrderService.vue";

const route = useRoute();
const { data, busy, error, retrying, refresh } = useOrderTracking(() =>
  String(route.params.id),
);
const stages = ["placed", "packing", "shipped", "delivered"];
</script>
<template>
  <PagePanel :busy="busy" :error="error"
    ><h1>{{ $tr("Order details") }}</h1>
    <p v-if="retrying">
      {{ $tr("Connection interrupted. Retrying automatically…") }}
    </p>
    <button v-if="error && data?.status !== 'delivered'" @click="refresh">
      {{ $tr("Refresh status") }}
    </button>
    <div v-if="data" role="status">
      <RouterLink class="account-link" to="/account/orders">{{
        $tr("← My orders")
      }}</RouterLink>
      <h2>{{ data.number || data.reference }}</h2>
      <ol
        v-if="stages.includes(data.status)"
        class="stages"
        :aria-label="$tr('Delivery progress')"
      >
        <li
          v-for="(stage, i) in stages"
          :key="stage"
          :aria-current="stage === data.status ? 'step' : undefined"
          :class="{ reached: i <= stages.indexOf(data.status) }"
        >
          {{ $tr(stage) }}
        </li>
      </ol>
      <p v-if="data.status === 'cancelled'">
        {{ $tr("This order was cancelled.") }}
      </p>
      <section v-if="data.payment === 'payme'" class="payme-status">
        <strong>Payme · {{ $tr(paymentState(data)) }}</strong>
        <template v-if="data.paymentStatus === 'pending'">
          <p v-if="data.paymentTestMode">{{ $tr("Test mode") }}</p>
          <a
            v-if="paymeUrl(data)"
            :href="paymeUrl(data)"
            referrerpolicy="no-referrer"
            >{{ $tr("Pay now") }}</a
          >
          <p v-else>
            {{ $tr("Payment unavailable. Please contact the store.") }}
          </p>
        </template>
      </section>
      <p v-else>
        {{ $tr(data.status) }} {{ $tr("· Payment") }}
        {{ $tr(data.paymentStatus) }}
      </p>
      <p v-for="i in data.items">
        {{ $num(i.quantity) }} × {{ i.name }} {{ i.variantLabel }} {{ i.sku }} ·
        {{ money(i.amount, data.currency) }}
      </p>
      <template v-if="data.promoCode">
        <p>
          {{ $tr("Subtotal") }}
          {{ money(data.subtotalBeforeDiscount, data.currency) }}
        </p>
        <p class="saving">
          {{ $tr("Discount (") }}{{ data.promoCode }})
          {{ money(-data.discountAmount, data.currency) }}
        </p>
      </template>
      <p>
        {{ data.address }} {{ $tr("· Delivery") }}
        {{ money(data.deliveryFee, data.currency) }}
      </p>
      <b>{{ $tr("Total") }} {{ money(data.total, data.currency) }}</b>
      <OrderService :key="data.id" :order="data" @refresh="refresh" /></div
  ></PagePanel>
</template>
<style scoped>
.payme-status {
  background: #f1faf1;
  padding: 1rem;
  border-radius: 0.75rem;
  margin: 1rem 0;
}
.payme-status a {
  display: block;
  width: fit-content;
  margin-top: 0.75rem;
  background: #20732c;
  color: white;
  padding: 0.65rem 1.2rem;
  border-radius: 2rem;
  font-weight: 600;
}
.stages {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 1rem 0;
  border-top: 1px solid #e5e5e5;
  font-size: 0.875rem;
}
.stages {
  list-style: none;
  border: 0;
  gap: 0.35rem;
}
.stages li {
  flex: 1;
  text-align: center;
  border-top: 4px solid #ddd;
  padding-top: 0.5rem;
  color: #666;
  text-transform: capitalize;
}
.stages .reached {
  color: #267329;
  border-color: #00a900;
}
.stages [aria-current] {
  font-weight: 600;
}
@media (max-width: 600px) {
  .stages {
    font-size: 0.75rem;
  }
}
</style>
