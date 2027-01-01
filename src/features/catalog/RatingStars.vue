<script setup>
import { computed } from "vue";
const props = defineProps({ rating: Number });
const value = computed(() => Math.max(0, Math.min(5, props.rating || 0)));
</script>
<template>
  <span
    class="rating-stars"
    role="img"
    :aria-label="
      $tr('Rating') + ' ' + $num(Math.round(value * 10) / 10) + ' / 5'
    "
    ><span aria-hidden="true">★★★★★</span
    ><span aria-hidden="true" :style="{ width: value * 20 + '%' }"
      >★★★★★</span
    ></span
  >
</template>
<style scoped>
.rating-stars {
  position: relative;
  display: inline-block;
  color: #d7dbd7;
  font:
    18px/1.2 Arial,
    sans-serif;
  white-space: nowrap;
}
.rating-stars span + span {
  position: absolute;
  inset: 0;
  overflow: hidden;
  color: #ff8a00;
}
</style>
