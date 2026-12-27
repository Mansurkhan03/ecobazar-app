<script setup lang="ts">
import ReorderButton from "./ReorderButton.vue";
import { useRoute } from "vue-router";
import { useResource } from "../../shared/composables/useResource";
import { listOrders } from "./api";
import { money } from "../../shared/format/money";
import { paymentState } from "./payment";
import PagePanel from "../../shared/ui/PagePanel.vue";

const route = useRoute();

const { data, busy, error, reload } = useResource(
  () => route.query.page,
  (value) => {
    const requested = Number(value);
    const page =
      Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    return listOrders(page);
  },
);
</script>
<template>
  <PagePanel :busy="busy" :error="error">
    <RouterLink class="account-link" to="/account">{{
      $tr("← My Account")
    }}</RouterLink>
    <h1>{{ $tr("My orders") }}</h1>
    <button v-if="error" @click="reload">{{ $tr("Retry") }}</button>
    <template v-if="data">
      <p v-if="!data.total">
        {{ $tr("No orders yet.") }}
        <RouterLink class="account-link" to="/shop">{{
          $tr("Browse products")
        }}</RouterLink>
      </p>
      <article v-for="order in data.items" :key="order.id" class="order-row">
        <div>
          <strong>{{ order.number }}</strong><small
            v-if="order.promoCode"
            class="saving"
            >{{ order.promoCode }} ·
            {{ money(-order.discountAmount, order.currency) }}</small
          ><small v-if="order.payment === 'payme'"
            >Payme · {{ $tr(paymentState(order)) }}</small
          ><time :datetime="order.createdAt">{{ $date(order.createdAt) }}</time>
          <small
            v-for="(item, index) in order.items"
            :key="index"
            class="order-line"
          >
            {{ $num(item.quantity) }} × {{ item.name
            }}<span v-if="item.variantLabel"> · {{ item.variantLabel }}</span>
          </small>
        </div>
        <span class="badge" :class="order.status">{{ $tr(order.status) }}</span>
        <div>
          <strong>{{ money(order.total, order.currency) }}</strong><small
            >{{ $num(order.itemsCount) }}
            {{ $tr(order.itemsCount === 1 ? "item" : "items") }}</small
          >
        </div>
        <RouterLink class="account-link" :to="'/orders/' + order.id">{{
          $tr("Details / Track")
        }}</RouterLink>
        <ReorderButton :id="order.id" :number="order.number" />
      </article>
      <div class="pages" v-if="data.page > 1 || data.total > data.limit">
        <RouterLink
          v-if="data.page > 1"
          class="account-link"
          :to="{ query: { page: data.items.length ? data.page - 1 : 1 } }"
          >{{
            $tr(data.items.length ? "← Previous" : "First page")
          }}</RouterLink
        >
        <span v-if="data.items.length"
          >{{ data.page }} / {{ Math.ceil(data.total / data.limit) }}</span
        >
        <span v-else>{{ $tr("No orders on this page.") }}</span>
        <RouterLink
          v-if="data.page * data.limit < data.total"
          class="account-link"
          :to="{ query: { page: data.page + 1 } }"
          >{{ $tr("Next →") }}</RouterLink
        >
      </div>
    </template>
  </PagePanel>
</template>
<style scoped>
.order-row .order-line {
  margin-top: 0.3rem;
}
.order-line span {
  color: #245d29;
  font-weight: 500;
}
.order-row small {
  max-width: 13rem;
  overflow-wrap: anywhere;
}
.order-row,
.pages {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 1rem 0;
  border-top: 1px solid #e5e5e5;
  font-size: 0.875rem;
}
.order-row time,
.order-row small {
  display: block;
  color: #606660;
}
.badge {
  background: #fff4db;
  color: #885400;
  border-radius: 2rem;
  padding: 0.25rem 0.75rem;
  text-transform: capitalize;
}
.badge.shipped,
.badge.delivered {
  background: #e6f6e7;
  color: #226824;
}
.badge.cancelled {
  background: #ffebeb;
  color: #942a29;
}
@media (max-width: 600px) {
  .order-row {
    display: grid;
    grid-template-columns: 1fr auto;
  }
}
</style>
