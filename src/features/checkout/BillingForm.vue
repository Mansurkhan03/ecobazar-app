<script setup>
import FormField from "../../shared/ui/FormField.vue";
import UiInput from "../../shared/ui/UiInput.vue";
import UiButton from "../../shared/ui/UiButton.vue";
import DeliveryZoneSelector from "./DeliveryZoneSelector.vue";
defineProps({ busy: Boolean, addressError: String });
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
    <h1>{{ $tr("Billing Information") }}</h1>
    <div class="billing-grid">
      <label
        v-for="[key, label, placeholder] in [
          ['first', 'First name', 'Your first name'],
          ['last', 'Last name', 'Your last name'],
          ['company', 'Company name (optional)', 'Company name'],
        ]"
        :key="key"
        >{{ $tr(label)
        }}<input
          :disabled="busy"
          v-model="billing[key]"
          :placeholder="$tr(placeholder)" /></label
      ><FormField
        class="wide"
        :label="$tr('Street address')"
        :error="addressError"
        v-slot="{ control }"
        ><UiInput
          v-bind="control"
          :aria-label="$tr('Delivery address')"
          autocomplete="street-address"
          :disabled="busy"
          required
          v-model="address"
          :placeholder="$tr('Street address')" /></FormField
      ><label
        v-for="[key, label] in [
          ['country', 'Country / Region'],
          ['zip', 'Zip code'],
        ]"
        :key="key"
        >{{ $tr(label)
        }}<input
          :disabled="busy"
          v-model="billing[key]"
          :placeholder="$tr(label)"
      /></label>
      <DeliveryZoneSelector v-model="zone" :busy="busy" />
    </div>
    <UiButton type="submit" :loading="busy">{{
      $tr("Check delivery options")
    }}</UiButton>
  </form>
</template>
