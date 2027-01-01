<script setup lang="ts">
import { money } from "../../shared/format/money";
import { adjustCart, setQuantity } from "./cart";

import type { CartLine } from "./cart.types";
defineProps<{ line: CartLine }>();
function editQuantity(line: CartLine, input: EventTarget | null) {
  if (!(input instanceof HTMLInputElement)) return;
  const value = input.valueAsNumber;
  input.value = String(line.quantity);
  setQuantity(line.product, value > 0 ? value : NaN);
}
</script>
<template>
  <article class="basket-row">
    <RouterLink
      class="item-name"
      :to="{
        path: '/product/' + line.product.id,
        query: line.product.variantId
          ? { variant: line.product.variantId }
          : {},
      }"
      ><img loading="lazy" :src="line.product.images[0]" alt="" />{{
        line.product.name
      }}
      {{ line.product.variantLabel }}</RouterLink
    ><span>{{ money(line.product.price, line.product.currency) }}</span>
    <div class="stepper">
      <button
        :aria-label="$tr('Decrease quantity')"
        :disabled="line.quantity <= 1"
        @click="adjustCart(line.product, -1)"
      >
        −</button
      ><input
        :aria-label="$tr('Quantity')"
        type="number"
        min="1"
        :max="line.product.stock"
        :value="line.quantity"
        @change="editQuantity(line, $event.target)"
      /><button
        :aria-label="$tr('Increase quantity')"
        :disabled="line.quantity >= line.product.stock"
        @click="adjustCart(line.product, 1)"
      >
        +
      </button>
    </div>
    <b>{{
      money(line.product.price * line.quantity, line.product.currency)
    }}</b><button
      class="cross"
      :aria-label="$tr('Remove')"
      @click="setQuantity(line.product, 0)"
    >
      ×
    </button>
  </article>
</template>
