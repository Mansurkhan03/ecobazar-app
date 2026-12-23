<script setup>
import "../../commerce.css";
import "./checkout.css";
import { useAction } from "../../shared/composables/useAction";
import { computed, onMounted, watch } from "vue";
import { useQuote } from "./useQuote";
import { useOrderAttempt } from "./useOrderAttempt";
import PagePanel from "../../shared/ui/PagePanel.vue";
import BillingForm from "./BillingForm.vue";
import OrderSummary from "./OrderSummary.vue";
import PromoCode from "./PromoCode.vue";
import PaymentMethods from "./PaymentMethods.vue";
import DeliveryMethods from "./DeliveryMethods.vue";

const { busy, error, fields, run } = useAction();
const otherFields = computed(() =>
  Object.fromEntries(
    Object.entries(fields.value).filter(([key]) => key !== "address"),
  ),
);
const checkout = useQuote();
const {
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
  ready,
  resetDelivery,
  recalculate,
  changePromo,
  price,
} = checkout;
const { submit, resume } = useOrderAttempt(checkout);
onMounted(() => run(resume));
watch(zone, () => {
  if (busy.value) return;
  resetDelivery();
  if (address.value.trim()) run(price);
});
</script>
<template>
  <PagePanel
    :busy="busy"
    :error="error"
    class="checkout-page"
    :fields="otherFields"
    :message="message"
    ><div class="order-layout">
      <BillingForm
        :address-error="fields.address"
        v-model:address="address"
        v-model:zone="zone"
        v-model:billing="billing"
        :busy="busy"
        @check="run(price)"
        @edit="resetDelivery"
      />
      <OrderSummary
        :quote="quote"
        :previous-total="previousTotal"
        :busy="busy"
        :ready="!!ready"
        @confirm="run(submit)"
      >
        <PromoCode
          v-model="promoInput"
          :quote="quote"
          :busy="busy"
          :promo-error="promoError"
          @apply="run(changePromo)"
          @remove="run(() => changePromo(true))"
        />
        <template v-if="quote">
          <DeliveryMethods
            v-model="delivery"
            :quote="quote"
            :busy="busy"
            @change="run(recalculate)"
          />
          <PaymentMethods
            v-model="payment"
            :quote="quote"
            :busy="busy"
            @change="run(recalculate)"
          />
        </template>
      </OrderSummary></div
  ></PagePanel>
</template>
