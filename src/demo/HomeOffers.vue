<script setup>
import { computed, ref, onMounted, onUnmounted } from "vue";

const now = ref(Date.now()),
  end = Date.parse(import.meta.env.VITE_DEAL_END || ""),
  remaining = computed(() => Math.max(0, Math.floor((end - now.value) / 1000))),
  parts = computed(() => [
    Math.floor(remaining.value / 86400),
    Math.floor(remaining.value / 3600) % 24,
    Math.floor(remaining.value / 60) % 60,
    remaining.value % 60,
  ]);
let timer;
onMounted(() => {
  if (end > now.value)
    timer = setInterval(() => (now.value = Date.now()), 1000);
});
onUnmounted(() => clearInterval(timer));
</script>
<template>
  <div class="campaigns">
    <RouterLink to="/shop?sort=price">
      <small>{{ $tr("Best Deals") }}</small>
      <h2>{{ $tr("Deal of the Month") }}</h2>
      <div class="clock" v-if="remaining">
        <span v-for="(part, i) in parts" :key="i"
          ><b>{{ String(part).padStart(2, "0") }}</b
          >{{ $tr(["Days", "Hours", "Mins", "Secs"][i]) }}</span
        >
      </div>

      <span class="shop-pill">{{ $tr("Shop now →") }}</span></RouterLink
    >
    <RouterLink to="/shop?inStock=1"
      ><small>{{ $tr("Fresh market") }}</small>
      <h2>{{ $tr("Our Special Products") }}</h2>
      <span class="shop-pill">{{ $tr("Shop now →") }}</span></RouterLink
    >
    <RouterLink to="/shop?category=Fruit"
      ><small>{{ $tr("100% Organic") }}</small>
      <h2>{{ $tr("Fresh fruit") }}</h2>
      <span class="shop-pill">{{ $tr("Shop now →") }}</span></RouterLink
    >
  </div>
</template>
