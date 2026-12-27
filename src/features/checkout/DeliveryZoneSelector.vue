<script setup>
import { useDeliveryZones } from "./useDeliveryZones";
defineProps({ busy: Boolean });
const id = defineModel();
const { zones, loading, failed, reload } = useDeliveryZones();
</script>
<template>
  <label v-if="zones.length || id"
    >{{ $tr("Delivery zone") }}
    <select v-model="id" :disabled="busy || loading" required>
      <option disabled value="">{{ $tr("Choose a zone") }}</option>
      <option v-for="zone in zones" :key="zone.id" :value="zone.id">
        {{ zone.name }} ({{ zone.code }})
      </option>
    </select></label
  >
  <p v-if="failed">
    {{ $tr("Only universal delivery is available.") }}
    <button type="button" :disabled="loading || busy" @click="reload">
      {{ $tr("Retry zones") }}
    </button>
  </p>
</template>
