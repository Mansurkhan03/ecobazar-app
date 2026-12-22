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
  <section class="offers">
    <article
      v-for="(offer, i) in ['Cow Milk', 'Soft Drink', 'Quick Breakfast']"
      :key="offer"
      :style="{
        backgroundImage:
          'url(/shopery/' + ['ddf57.png', '04a69.png', '3d11f.png'][i] + ')',
      }"
    >
      <small>{{
        ["Starting at $14.99", "Drink Sale", "100% Organic"][i]
      }}</small>
      <h2>{{ offer }}</h2>
      <RouterLink to="/shop">Shop Now →</RouterLink>
    </article>
  </section>
  <section class="bestdeal">
    <small>Best Deals</small>
    <h2>Our Special Products<br />Deal of the Month</h2>
    <div class="clock" v-if="remaining">
      <span v-for="(part, i) in parts" :key="i"
        ><b>{{ String(part).padStart(2, "0") }}</b
        >{{ ["Days", "Hours", "Mins", "Secs"][i] }}</span
      >
    </div>
    <RouterLink class="cta" to="/shop">Shop now →</RouterLink>
  </section>
</template>
