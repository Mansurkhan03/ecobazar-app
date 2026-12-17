<script setup>
import { computed, ref } from "vue";
import { api, money } from "./api";
const props = defineProps({ order: { type: Object, required: true } });
const emit = defineEmits(["refresh"]);
const notes = ref(""),
  lines = ref([]),
  open = ref(false),
  saving = ref(false),
  error = ref(""),
  sent = ref(false);
const available = computed(() =>
  props.order.items.filter((i) => i.returnableQuantity > 0),
);
const selected = computed(() => lines.value.filter((i) => i.selected));
const tracking = computed(() => {
  const url = props.order.trackingUrl;
  if (!url || url === props.order.orderUrl || !/^https?:\/\//i.test(url))
    return "";
  return url;
});
function start() {
  lines.value = available.value.map((i) => ({
    ...i,
    selected: false,
    requested: 1,
    reason: "",
  }));
  notes.value = "";
  error.value = "";
  sent.value = false;
  open.value = true;
}
async function submit() {
  if (saving.value || !selected.value.length) return;
  saving.value = true;
  error.value = "";
  try {
    await api("/orders/" + props.order.id + "/returns", "POST", {
      items: selected.value.map((i) => ({
        orderItem: i.orderItem ?? i.id,
        quantity: i.requested,
        reason: i.reason.trim(),
      })),
      customerNotes: notes.value.trim() || undefined,
    });
    sent.value = true;
    open.value = false;
    emit("refresh");
  } catch (e) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>
<template>
  <section
    v-if="order.shippedAt || order.carrier || order.trackingNumber || tracking"
    class="shipment"
  >
    <h3>Shipment · Yetkazib berish</h3>
    <p v-if="order.shippedAt">
      Shipped {{ new Date(order.shippedAt * 1000).toLocaleDateString() }}
    </p>
    <p v-if="order.carrier">{{ order.carrier }}</p>
    <p v-if="order.trackingNumber">
      Tracking number · <strong>{{ order.trackingNumber }}</strong>
    </p>
    <a
      v-if="tracking"
      :href="tracking"
      target="_blank"
      rel="noopener noreferrer"
      >Track shipment ↗</a
    >
  </section>
  <section v-if="order.status === 'delivered'" class="returns">
    <h3>Returns &amp; refunds</h3>
    <p v-if="sent" role="status">Return request submitted.</p>
    <button v-if="available.length && !open" @click="start">
      Return request · Qaytarish so‘rovi
    </button>
    <form v-if="open" @submit.prevent="submit">
      <p>Select items to return</p>
      <fieldset
        v-for="item in lines"
        :key="item.orderItem ?? item.id"
        :disabled="saving"
      >
        <label class="select-item"
          ><input type="checkbox" v-model="item.selected" />{{ item.name }}
          {{ item.variantLabel }} ({{
            item.returnableQuantity
          }}
          available)</label
        >
        <template v-if="item.selected">
          <label
            >Quantity<input
              type="number"
              required
              min="1"
              :max="item.returnableQuantity"
              v-model.number="item.requested"
          /></label>
          <label
            >Reason<input required maxlength="1000" v-model="item.reason"
          /></label>
        </template>
      </fieldset>
      <label
        >Additional notes<textarea v-model="notes" maxlength="2000" />
      </label>
      <p role="alert" v-if="error">{{ error }}</p>
      <button :disabled="!selected.length || saving">Submit return</button>
      <button type="button" :disabled="saving" @click="open = false">
        Cancel
      </button>
    </form>
    <article v-for="entry in order.returns" :key="entry.id">
      <strong>Return #{{ entry.id }} · {{ entry.status }}</strong>
      <p v-for="line in entry.items" :key="line.orderItem">
        {{ line.quantity }} × {{ line.name }} {{ line.variantLabel }} ·
        {{ line.reason }}
      </p>
    </article>
    <article v-for="refund in order.refunds" :key="refund.id">
      <strong
        >Refund · {{ refund.status }} ·
        {{ money(refund.amount, refund.currency) }}</strong
      >
      <p>
        {{ refund.reason }}
        <span v-if="refund.returnId"> · Return #{{ refund.returnId }}</span>
      </p>
    </article>
    <button type="button" class="refresh" @click="emit('refresh')">
      Refresh status
    </button>
  </section>
</template>
<style scoped>
.shipment,
.returns {
  margin: 1.4rem 0 0;
  padding: 1rem;
  border: 1px solid #dfe9df;
  border-radius: 12px;
  overflow-wrap: anywhere;
}
.shipment {
  background: #f4fbf4;
}
.shipment h3,
.returns h3 {
  margin-top: 0;
}
.shipment a,
.refresh {
  font-weight: 600;
  color: #23652a;
  text-decoration: underline;
}
.refresh {
  background: transparent;
  padding: 0.7rem;
  display: block;
}
article {
  border-top: 1px solid #dce8dc;
  margin-top: 1rem;
  padding-top: 1rem;
}
fieldset {
  min-width: 0;
  border: 1px solid #dfe9df;
  border-radius: 8px;
  padding: 0.8rem;
}
.select-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.select-item input {
  width: auto;
  accent-color: #20732c;
}
</style>
