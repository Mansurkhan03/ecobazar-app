<script setup>
defineProps({ quote: Object, busy: Boolean });
const payment = defineModel();
defineEmits(["change"]);
function paymentLabel(option) {
  if (option.id === "cash") return "Cash on delivery";
  if (option.id === "payme") return "Payme · Online payment";
  return option.name;
}
</script>
<template>
  <fieldset class="payment-methods">
    <legend>{{ $tr("Payment Method") }}</legend>
    <label v-for="p in quote.payments" :key="p.id"
      ><input
        type="radio"
        name="payment"
        v-model="payment"
        :value="p.id"
        :disabled="busy"
        @change="$emit('change')"
      />{{ $tr(paymentLabel(p)) }}</label
    >
  </fieldset>
</template>
