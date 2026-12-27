<script setup>
defineProps({ quote: Object, busy: Boolean });
const delivery = defineModel();
defineEmits(["change"]);
</script>
<template>
  <p v-if="!quote.deliveries.length">
    {{
      $tr("No delivery is available. Change your address or update your cart.")
    }}
  </p>
  <label
    >{{ $tr("Delivery method")
    }}<select v-model="delivery" :disabled="busy" @change="$emit('change')">
      <option value="">{{ $tr("Choose delivery") }}</option>
      <option :key="d.id" v-for="d in quote.deliveries" :value="d.id">
        {{ d.name }}
      </option>
    </select></label
  >
</template>
