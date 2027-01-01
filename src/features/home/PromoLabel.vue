<script setup>
import { money } from "../../shared/format/money";
defineProps({ promo: { type: Object, required: true } });
</script>
<template>
  <div class="promo-label">
    <strong
      >{{
        promo.type === "percentage"
          ? promo.value + "%"
          : money(promo.value, promo.currency)
      }}
      {{ $tr("OFF") }}</strong
    >
    <div>
      {{ $tr("Promo code") }} <b>{{ promo.code }}</b>
    </div>
    <div v-if="promo.minimum">
      {{ $tr("Minimum order") }} {{ money(promo.minimum, promo.currency) }}
    </div>
    <div v-if="promo.cap">
      {{ $tr("Maximum discount") }} {{ money(promo.cap, promo.currency) }}
    </div>
    <div v-if="promo.perCustomer">
      {{ $tr("Uses per customer") }} {{ promo.perCustomer }}
    </div>
  </div>
</template>
<style scoped>
.promo-label {
  margin-block: 12px;
  overflow-wrap: anywhere;
  font-size: 14px;
  line-height: 1.6;
}
.promo-label strong {
  display: inline-block;
  font-size: clamp(18px, 2vw, 30px);
  margin-bottom: 6px;
  max-width: 100%;
}
.promo-label b {
  user-select: all;
}
</style>
