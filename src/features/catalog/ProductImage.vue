<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Product } from "./product.types";
const props = defineProps<{
  product: Pick<Product, "images" | "imageSources" | "name">;
  index?: number;
  priority?: boolean;
  detail?: boolean;
}>();
const src = computed(() => props.product.images[props.index ?? 0]);
const failed = ref(false);
watch(src, () => (failed.value = false));
const sets = computed(() =>
  failed.value ? null : props.product.imageSources?.[props.index ?? 0],
);
const sizes = computed(() =>
  props.detail
    ? "(max-width: 760px) 94vw, (max-width: 1360px) 48vw, 648px"
    : "(max-width: 800px) 46vw, (max-width: 1360px) 25vw, 330px",
);
</script>
<template>
  <picture>
    <source
      v-if="sets?.avif"
      type="image/avif"
      :srcset="sets.avif"
      :sizes="sizes"
    />
    <img
      :src="src"
      :srcset="sets?.webp"
      :sizes="sets?.webp ? sizes : undefined"
      :alt="product.name"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : 'auto'"
      width="260"
      :height="detail ? 260 : 200"
      @error="failed = true"
    />
  </picture>
</template>
