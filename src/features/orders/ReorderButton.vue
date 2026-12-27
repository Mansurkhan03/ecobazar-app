<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { state } from "../../api";
import UiModal from "../../shared/ui/UiModal.vue";
import { requestError } from "../../shared/requestError";
import { money } from "../../shared/format/money";
import { loadCart, withCart } from "../cart/cart";
import { reorder } from "./api";
import type { Reorder } from "./order.types";

const props = defineProps<{ id: number; number: string }>();
const router = useRouter();
const open = ref(false),
  busy = ref(false),
  error = ref("");
const preview = ref<Reorder>();
const available = computed(() =>
  preview.value?.items.some((line) => line.quantity > 0),
);
async function review() {
  if (busy.value) return;
  open.value = true;
  busy.value = true;
  preview.value = undefined;
  error.value = "";
  try {
    preview.value = await withCart(() => reorder(props.id));
  } catch (cause) {
    error.value = requestError(cause).message;
  } finally {
    busy.value = false;
  }
}
async function add() {
  if (busy.value || !available.value || !preview.value) return;
  busy.value = true;
  const revision = preview.value.revision;
  const token = state.token;
  try {
    await withCart(() => reorder(props.id, revision));
    preview.value = undefined;
    await loadCart();
    if (state.token === token && open.value) {
      open.value = false;
      await router.push("/cart");
    }
  } catch (cause) {
    preview.value = undefined;
    const failure = requestError(cause);
    error.value =
      failure.status === 409
        ? "Cart or offers changed. Check the cart before reviewing again."
        : "Could not confirm the update. Check your cart before retrying.";
    if (state.token === token) await loadCart();
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <button type="button" class="reorder" @click="review" :disabled="busy">
    {{ $tr("Order again") }}
  </button>
  <UiModal v-model="open" :label="$tr('Order again')" :loading="busy">
    <section class="review">
      <h2>{{ $tr("Order again") }} · {{ number }}</h2>
      <p>
        {{
          $tr(
            "Your cart will be kept. Confirm your order separately at checkout.",
          )
        }}
      </p>
      <p v-if="busy" role="status">{{ $tr("Loading…") }}</p>
      <p v-if="error" role="alert">
        {{ $tr(error) }}
        <RouterLink to="/cart">{{ $tr("Shopping cart") }}</RouterLink>
      </p>
      <template v-if="preview">
        <div v-for="(line, index) in preview.items" :key="index" class="line">
          <strong>{{ line.name }} {{ line.label }}</strong>
          <small v-if="line.existing"
            >{{ $tr("Already in cart") }} · {{ $num(line.existing) }}</small
          >
          <span v-if="!line.quantity" class="warning">{{
            $tr("Unavailable")
          }}</span>
          <template v-else-if="line.price !== null">
            <span
              v-if="line.oldPrice !== null && line.oldPrice !== line.price"
              class="warning"
            >
              {{ $tr("Price changed") }} ·
              <s>{{ money(line.oldPrice, preview.currency) }}</s> →
            </span>
            <span
              >{{ $num(line.quantity) }} ×
              {{ money(line.price, preview.currency) }}</span
            >
            <small v-if="line.quantity < line.requested" class="warning"
              >{{ $tr("Limited stock") }} · {{ line.quantity }} /
              {{ line.requested }}</small
            >
          </template>
        </div>
      </template>
      <div class="actions">
        <button type="button" :disabled="busy" @click="open = false">
          {{ $tr("Cancel") }}
        </button>
        <button v-if="error" type="button" :disabled="busy" @click="review">
          {{ $tr("Review again") }}
        </button>
        <button
          v-else
          type="button"
          :disabled="!available || busy"
          @click="add"
        >
          {{ $tr("Add available items") }}
        </button>
      </div>
    </section>
  </UiModal>
</template>
<style scoped>
.review {
  overflow-wrap: anywhere;
  font-size: 0.9rem;
}
.review h2 {
  font-size: 1.1rem;
  margin: 0 0 0.6rem;
}
.line {
  display: grid;
  gap: 0.3rem;
  border-top: 1px solid #dee6de;
  padding: 0.85rem 0;
}
.warning,
.review [role="alert"] {
  color: #8b4705;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
.reorder,
.actions button {
  padding: 0.65rem 1rem;
  border: 1px solid #236b2d;
  border-radius: 2rem;
  color: #236b2d;
  background: white;
  font: inherit;
  cursor: pointer;
}
.actions button:last-child {
  background: #236b2d;
  color: white;
}
button:disabled {
  opacity: 0.55;
  cursor: default;
}
@media (max-width: 600px) {
  .reorder {
    grid-column: 1/-1;
  }
}
</style>
