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
        $tr(["Starting at $14.99", "Drink Sale", "100% Organic"][i])
      }}</small>
      <h2>{{ $tr(offer) }}</h2>
      <RouterLink to="/shop">{{ $tr("Shop Now →") }}</RouterLink>
    </article>
  </section>
  <section class="bestdeal">
    <small>{{ $tr("Best Deals") }}</small>
    <h2>
      {{ $tr("Our Special Products") }}<br />{{ $tr("Deal of the Month") }}
    </h2>
    <div class="clock" v-if="remaining">
      <span v-for="(part, i) in parts" :key="i"
        ><b>{{ String(part).padStart(2, "0") }}</b
        >{{ $tr(["Days", "Hours", "Mins", "Secs"][i]) }}</span
      >
    </div>
    <RouterLink class="cta" to="/shop">{{ $tr("Shop now →") }}</RouterLink>
  </section>
</template>

<style>
.offers {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin: 5vw 0;
}
.offers article {
  padding: 6% 5%;
  border-radius: 8px;
  background-size: cover;
  background-position: center;
  min-height: clamp(150px, 14vw, 260px);
}
.offers a {
  display: inline-block;
  background: white;
  border-radius: 2rem;
  padding: 8px 18px;
  color: #008307;
  font-weight: 600;
}
.bestdeal {
  text-align: center;
  margin-inline: calc(-1 * var(--gutter));
  padding: 5vw 18px;
  background: #edf2ee url(/shopery/689f9.png) 8% center/27% auto no-repeat;
  position: relative;
  isolation: isolate;
  overflow: hidden;
}
.bestdeal:after {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  background: url(/shopery/5c95d.png) 94% bottom/36% auto no-repeat;
}
.bestdeal h2 {
  color: #002603;
  margin: 10px auto 24px;
}
.clock {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
}
.clock span {
  background: white;
  padding: 10px;
  border-radius: 4px;
  font-size: 11px;
}
.clock b {
  display: block;
  color: var(--green);
  font-size: 24px;
}
@media (max-width: 760px) {
  .offers {
    grid-template-columns: 1fr;
  }
  .offers article {
    padding: 16px 25px;
  }
  .bestdeal {
    padding: 2.5rem 1rem 6rem;
    background-size: 26%;
    background-position: left bottom;
  }
  .bestdeal:after {
    background-position: right bottom;
  }
  .bestdeal h2 {
    font-size: 26px;
  }
}
</style>
