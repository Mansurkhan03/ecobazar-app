<script setup>
defineProps({ quote: Object, busy: Boolean });
const payment = defineModel();
defineEmits(["change"]);
function paymentLabel(option) {
  if (option.id === "cash") return "Cash on delivery · Yetkazilganda naqd";
  if (option.id === "payme") return "Payme · Onlayn to‘lov";
  return option.name;
}
</script>
<template>
  <fieldset class="payment-methods">
    <legend>Payment Method</legend>
    <label v-for="p in quote.payments" :key="p.id"
      ><input
        type="radio"
        name="payment"
        v-model="payment"
        :value="p.id"
        :disabled="busy"
        @change="$emit('change')"
      />{{ paymentLabel(p) }}</label
    >
  </fieldset>
</template>
