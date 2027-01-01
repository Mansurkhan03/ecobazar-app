<script setup lang="ts">
import { ref } from "vue";
import type { Schemas } from "../../shared/api/types";
defineProps<{ image?: Schemas["Media"] | null }>();
const failed = ref(false);
const sizes = "(max-width: 600px) 44vw, 220px";
</script>
<template>
  <picture v-if="image?.url && !failed">
    <source
      v-if="image.sources?.avif"
      type="image/avif"
      :srcset="image.sources.avif"
      :sizes="sizes"
    />
    <img
      :src="image.url"
      :srcset="image.sources?.webp"
      :sizes="sizes"
      alt=""
      loading="lazy"
      @error="failed = true"
    />
  </picture>
  <svg
    v-else
    class="category-placeholder"
    viewBox="0 0 145 100"
    aria-hidden="true"
    fill="none"
    stroke="#879a89"
    stroke-width="2"
  >
    <rect x="54" y="32" width="37" height="36" rx="5" />
    <circle cx="65" cy="43" r="4" />
    <path d="M55 62l10-10 7 6 9-11 10 12" />
  </svg>
</template>
