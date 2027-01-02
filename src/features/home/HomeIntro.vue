<script setup>
import PromoLabel from "./PromoLabel.vue";
import HomeImage from "./HomeImage.vue";
const props = defineProps({ entries: Array, sides: Array, managed: Boolean });
import { ref, computed, watch } from "vue";
import { tr } from "../../shared/i18n";
import { demo } from "../../shared/api";
import { store } from "../settings/useStoreSettings";
const slide = ref(0);
const samples = [
  ["farmer", demo ? "Fresh & Healthy Organic Food" : "Fresh market", "/shop"],
  [
    "fresh",
    demo ? "Fresh Cauliflower" : "Affordable picks",
    "/shop?sort=price",
  ],
  ["herbs", "Featured Products", "/shop?inStock=1"],
];
const slides = computed(() =>
  props.managed || props.entries.length
    ? props.entries
    : samples.map(([asset, title, target]) => ({
        image: "/home/" + asset + ".webp",
        title: tr(title),
        target,
      })),
);
const active = computed(() => slides.value[slide.value] || slides.value[0]);
const banners = computed(() =>
  props.managed || props.sides.length
    ? props.sides
    : [
        {
          title: demo ? "75% " + tr("OFF") : tr("Lowest price"),
          body: tr("Fresh market"),
          target: "/shop?inStock=1&sort=price",
        },
        {
          title: tr("Top rated"),
          body: tr("Rating") + " · 4+",
          target: "/shop?minRating=4",
        },
      ],
);
watch(
  () => slides.value.length,
  () => {
    slide.value = 0;
  },
);
const services = [
  ["b937c", "Delivery", "Delivery method", "delivery"],
  ["a26cc", "Contact Us", "Instant access to Contact", "contact"],
  ["3fcbb", "Payment Method", "FAQs", "faq"],
  ["f43bf", "Returns", "View our return policy", "returns"],
];
</script>
<template>
  <div
    class="market-hero"
    v-if="active || banners.length"
    :class="{ solo: !banners.length, withoutPitch: !active }"
  >
    <section
      v-if="active"
      class="pitch"
      :style="{ gridRow: 'span ' + Math.max(1, banners.length) }"
      aria-live="polite"
    >
      <HomeImage
        :row="active"
        fallback="/home/farmer.webp"
        priority
        sizes="(max-width: 800px) 94vw, 872px"
      />
      <h1>{{ active.title || $tr("Fresh market") }}</h1>
      <PromoLabel v-if="active.promo" :promo="active.promo" />
      <p v-else-if="demo && slide === 0">
        {{ $tr("Best deals") }} <strong>70% {{ $tr("OFF") }}</strong>
      </p>
      <p v-if="active.body || (!active.promo && !demo)">
        {{ active.body || store.storeName }}
      </p>
      <RouterLink class="shop-pill" :to="active.target || '/shop'">{{
        active.buttonText || $tr("Shop now →")
      }}</RouterLink>
      <div class="slide-controls" v-if="slides.length > 1">
        <button
          :aria-label="$tr('Previous slide')"
          @click="slide = (slide + slides.length - 1) % slides.length"
        >
          ←
        </button>
        <span
          v-for="(_, i) in slides"
          :key="i"
          :class="{ active: i === slide }"
        ></span>
        <button
          :aria-label="$tr('Next slide')"
          @click="slide = (slide + 1) % slides.length"
        >
          →
        </button>
      </div>
    </section>
    <RouterLink
      v-for="(side, i) in banners"
      :key="side.id ?? i"
      class="mini-promo"
      :class="{ herbs: i % 2 === 1, custom: side.image || side.mobileMedia }"
      :to="side.target || '/shop'"
    >
      <HomeImage :row="side" priority />
      <small>{{ side.body }}</small>
      <strong>{{ side.title }}</strong>
      <PromoLabel v-if="side.promo" :promo="side.promo" />
      <span>{{ side.buttonText || $tr("Shop Now →") }}</span>
    </RouterLink>
  </div>
  <div class="market-services">
    <RouterLink
      v-for="[icon, title, sub, to] in services"
      :key="to"
      :to="'/info/' + to"
      ><img :src="'/shopery/' + icon + '.svg'" alt="" />
      <div>
        <strong>{{ $tr(title) }}</strong><span>{{ $tr(sub) }}</span>
      </div></RouterLink
    >
  </div>
</template>
