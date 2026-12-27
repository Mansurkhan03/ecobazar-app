<script setup lang="ts">
import type { Variant } from "./product.types";
defineProps<{
  product: {
    variants?: Variant[];
    variantId?: number;
    variantLabel?: string;
    sku?: string;
    stock: number;
  };
}>();
defineEmits<{ select: [id: number] }>();
</script>
<template>
  <div v-if="product.variants?.length" class="packs">
    <div
      v-if="product.variants.length > 1"
      role="group"
      :aria-label="$tr('Pack size')"
    >
      <button
        v-for="v in product.variants"
        :key="v.id"
        type="button"
        :disabled="!v.stockQuantity"
        :aria-pressed="v.id === product.variantId"
        @click="$emit('select', v.id)"
      >
        {{ v.label }}
      </button>
    </div>
    <span aria-live="polite"
      >{{ product.variantLabel }} · {{ product.sku }} ·
      {{ $num(product.stock) }} {{ $tr("available") }}</span
    >
  </div>
</template>
<style scoped>
.packs {
  margin: 0.6rem 0;
  font-size: 0.76rem;
  color: #526054;
  overflow-wrap: anywhere;
}
.packs div {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 0.35rem;
}
.packs button {
  background: white;
  border: 1px solid #bbc8bc;
  color: #264529;
  padding: 0.4rem 0.65rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  width: auto;
  height: auto;
}
.packs button[aria-pressed="true"] {
  border-color: #198330;
  background: #e7f7e9;
  color: #175920;
}
.packs button:disabled {
  text-decoration: line-through;
  opacity: 0.5;
}
</style>
