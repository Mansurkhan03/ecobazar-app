<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { api } from "../../api";
import { money } from "../../shared/format/money";

import type { OrderDetail } from "./order.types";
import { requestError } from "../../shared/requestError";
type ReturnDraft = OrderDetail["items"][number] & {
  selected: boolean;
  requested: number | "";
  reason: string;
};
const props = defineProps<{ order: OrderDetail }>();
const emit = defineEmits<{ refresh: [] }>();
const notes = ref(""),
  lines = ref<ReturnDraft[]>([]),
  open = ref(false),
  isSubmitting = ref(false),
  retry = ref(false),
  conflict = ref(""),
  error = ref(""),
  sent = ref(false);
const available = computed(() =>
  props.order.items.filter((i) => i.returnableQuantity > 0),
);
const selected = computed(() => lines.value.filter((i) => i.selected));
const items = computed(() =>
  selected.value.map((i) => ({
    orderItem: i.orderItem ?? i.id,
    quantity: i.requested,
    reason: i.reason.trim(),
  })),
);
let requestKey: string | undefined;
function prepareAttempt() {
  requestKey = crypto.randomUUID();
  retry.value = false;
  error.value = "";
}
watch(
  () => JSON.stringify(items.value),
  () => {
    if (error.value) prepareAttempt();
  },
);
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
  prepareAttempt();
  sent.value = false;
  open.value = true;
}
function close() {
  open.value = false;
  conflict.value = "";
  requestKey = undefined;
}
async function submit() {
  if (
    !open.value ||
    !requestKey ||
    conflict.value ||
    isSubmitting.value ||
    !selected.value.length
  )
    return;
  isSubmitting.value = true;
  error.value = "";
  try {
    const result = await api<{ id: number }>(
      "/orders/" + props.order.id + "/returns",
      "POST",
      { items: items.value, customerNotes: notes.value.trim() || undefined },
      { "Idempotency-Key": requestKey },
    );
    if (!result?.id) throw Error("Missing return confirmation.");
    sent.value = true;
    close();
    emit("refresh");
  } catch (cause) {
    const e = requestError(cause);
    if (e.status === 409) {
      conflict.value = e.message;
      emit("refresh");
      return;
    }
    retry.value = !e.status || e.status >= 500 || e.status === 408;
    error.value = retry.value
      ? "We couldn't confirm your return. Retry with the same details to check the result safely."
      : e.message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>
<template>
  <section
    v-if="order.shippedAt || order.carrier || order.trackingNumber || tracking"
    class="shipment"
  >
    <h3>{{ $tr("Shipment") }}</h3>
    <p v-if="order.shippedAt">
      {{ $tr("Shipped") }} {{ $date(order.shippedAt * 1000, false) }}
    </p>
    <p v-if="order.carrier">{{ order.carrier }}</p>
    <p v-if="order.trackingNumber">
      {{ $tr("Tracking number ·") }} <strong>{{ order.trackingNumber }}</strong>
    </p>
    <a
      v-if="tracking"
      :href="tracking"
      target="_blank"
      rel="noopener noreferrer"
      >{{ $tr("Track shipment ↗") }}</a
    >
  </section>
  <section v-if="order.status === 'delivered'" class="returns">
    <h3>{{ $tr("Returns & refunds") }}</h3>
    <p v-if="sent" role="status">{{ $tr("Return request submitted.") }}</p>
    <button v-if="available.length && !open" @click="start">
      {{ $tr("Return request") }}
    </button>
    <template v-if="conflict">
      <p role="alert">{{ $tr(conflict) }}</p>
      <button type="button" @click="close">{{ $tr("Dismiss") }}</button>
    </template>
    <form v-else-if="open" @submit.prevent="submit">
      <p>{{ $tr("Select items to return") }}</p>
      <fieldset
        v-for="item in lines"
        :key="item.orderItem ?? item.id"
        :disabled="isSubmitting"
      >
        <label class="select-item"
          ><input type="checkbox" v-model="item.selected" />{{ item.name }}
          {{ item.variantLabel }} ({{ $num(item.returnableQuantity) }}
          {{ $tr("available)") }}</label
        >
        <template v-if="item.selected">
          <label
            >{{ $tr("Quantity")
            }}<input
              type="number"
              required
              min="1"
              :max="item.returnableQuantity"
              v-model.number="item.requested"
          /></label>
          <label
            >{{ $tr("Reason")
            }}<input required maxlength="1000" v-model="item.reason"
          /></label>
        </template>
      </fieldset>
      <label
        >{{ $tr("Additional notes")
        }}<textarea
          :disabled="isSubmitting || retry"
          v-model="notes"
          maxlength="2000"
        />
      </label>
      <p role="alert" v-if="error">{{ $tr(error) }}</p>
      <button :disabled="!selected.length || isSubmitting">
        {{ $tr(retry ? "Retry return" : "Submit return") }}
      </button>
      <button type="button" :disabled="isSubmitting" @click="close">
        {{ $tr("Cancel") }}
      </button>
    </form>
    <article v-for="entry in order.returns" :key="entry.id">
      <strong
        >{{ $tr("Return #") }}{{ entry.id }} · {{ $tr(entry.status) }}</strong
      >
      <p v-for="line in entry.items" :key="line.orderItem">
        {{ $num(line.quantity) }} × {{ line.name }} {{ line.variantLabel }} ·
        {{ line.reason }}
      </p>
    </article>
    <article v-for="refund in order.refunds" :key="refund.id">
      <strong
        >{{ $tr("Refund ·") }} {{ $tr(refund.status) }} ·
        {{ money(refund.amount, refund.currency) }}</strong
      >
      <p>
        {{ refund.reason }}
        <span v-if="refund.returnId">
          {{ $tr("· Return #") }}{{ refund.returnId }}</span
        >
      </p>
    </article>
    <button
      type="button"
      class="refresh"
      :disabled="isSubmitting"
      @click="emit('refresh')"
    >
      {{ $tr("Refresh status") }}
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
