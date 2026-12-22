<script setup>
import DeliveryZoneSelector from "./DeliveryZoneSelector.vue";
defineProps({ busy: Boolean });
const zone = defineModel("zone");
const billing = defineModel("billing"),
  address = defineModel("address");
defineEmits(["check", "edit"]);
</script>
<template>
  <form
    class="billing-form"
    @submit.prevent="$emit('check')"
    @input="$emit('edit')"
  >
    <h1>Billing Information</h1>
    <div class="billing-grid">
      <label
        v-for="[key, label, placeholder] in [
          ['first', 'First name', 'Your first name'],
          ['last', 'Last name', 'Your last name'],
          ['company', 'Company name (optional)', 'Company name'],
        ]"
        :key="key"
        >{{ label
        }}<input
          :disabled="busy"
          v-model="billing[key]"
          :placeholder="placeholder" /></label
      ><label class="wide"
        >Street address<input
          aria-label="Delivery address"
          autocomplete="street-address"
          :disabled="busy"
          required
          v-model="address"
          placeholder="Street address" /></label
      ><label
        v-for="[key, label] in [
          ['country', 'Country / Region'],
          ['zip', 'Zip code'],
        ]"
        :key="key"
        >{{ label
        }}<input :disabled="busy" v-model="billing[key]" :placeholder="label"
      /></label>
      <DeliveryZoneSelector v-model="zone" :busy="busy" />
    </div>
    <button :disabled="busy">Check delivery options</button>
  </form>
</template>
