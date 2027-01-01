<script setup>
import PromoLabel from "./PromoLabel.vue";
defineProps({ hero: Object, side: Object });
import { ref } from "vue";
import { demo } from "../../shared/api";
import { store } from "../settings/useStoreSettings";
const slide = ref(0);
const slides = [
  ["farmer", demo ? "Fresh & Healthy Organic Food" : "Fresh market", "/shop"],
  [
    "fresh",
    demo ? "Fresh Cauliflower" : "Affordable picks",
    "/shop?sort=price",
  ],
  ["herbs", "Featured Products", "/shop?inStock=1"],
];
const services = [
  ["b937c", "Delivery", "Delivery method", "delivery"],
  ["a26cc", "Contact Us", "Instant access to Contact", "contact"],
  ["3fcbb", "Payment Method", "FAQs", "faq"],
  ["f43bf", "Returns", "View our return policy", "returns"],
];
</script>
<template>
  <div class="market-hero">
    <section class="pitch" aria-live="polite">
      <img
        :src="
          slide === 0 && hero?.image
            ? hero.image
            : '/home/' + slides[slide][0] + '.webp'
        "
        fetchpriority="high"
        alt=""
      />
      <h1>{{ $tr(slides[slide][1]) }}</h1>
      <PromoLabel v-if="hero && slide === 0" :promo="hero.promo" />
      <p v-else-if="demo && slide === 0">
        {{ $tr("Best deals") }} <strong>70% {{ $tr("OFF") }}</strong>
      </p>
      <p v-else>{{ store.storeName }}</p>
      <RouterLink
        class="shop-pill"
        :to="slide === 0 && hero ? hero.target : slides[slide][2]"
        >{{ $tr("Shop now →") }}</RouterLink
      >
      <div class="slide-controls">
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
      class="mini-promo"
      :style="
        side?.image
          ? { backgroundImage: 'url(' + JSON.stringify(side.image) + ')' }
          : undefined
      "
      :to="side?.target || '/shop?inStock=1&sort=price'"
    >
      <small>{{ $tr("Fresh market") }}</small>
      <PromoLabel v-if="side" :promo="side.promo" /><strong v-else>{{
        demo ? "75% " + $tr("OFF") : $tr("Lowest price")
      }}</strong>
      <span>{{ $tr("Shop Now →") }}</span>
    </RouterLink>
    <RouterLink class="mini-promo herbs" to="/shop?minRating=4">
      <small>{{ $tr("Rating") }} · 4+</small>
      <strong>{{ $tr("Top rated") }}</strong>
      <span>{{ $tr("Shop Now →") }}</span>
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
