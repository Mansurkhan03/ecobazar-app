<script setup>
defineProps({ busy: Boolean, quote: Object, promoError: String });
const promoInput = defineModel();
defineEmits(["apply", "remove"]);
</script>
<template>
  <div class="coupon" v-if="quote || promoError">
    <label
      >{{ $tr("Promo code")
      }}<input
        v-model="promoInput"
        maxlength="64"
        :disabled="busy || !!quote?.promoCode"
        @keydown.enter.prevent="
          promoInput.trim() && !quote?.promoCode && $emit('apply')
        "
    /></label>
    <button
      v-if="!quote?.promoCode"
      :disabled="busy || !promoInput.trim()"
      @click="$emit('apply')"
    >
      {{ $tr("Apply") }}
    </button>
    <button
      v-if="quote?.promoCode || promoError"
      :disabled="busy"
      @click="$emit('remove')"
    >
      {{ $tr("Remove") }}
    </button>
    <span v-if="promoError" role="alert">{{ $tr(promoError) }}</span>
  </div>
</template>
<style scoped>
.coupon {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: end;
  margin: 18px 0;
}
.coupon label {
  flex: 1 1 140px;
  min-width: 0;
}
.coupon input {
  width: 100%;
  text-transform: uppercase;
}
.coupon button {
  font-size: 13px;
  padding: 12px 16px;
}
.coupon [role="alert"] {
  width: 100%;
  color: #ae2929;
}
</style>
