<script setup>
import { ref } from "vue";

const slide = ref(1);
const slides = [
  {
    title: "Our Special Products Deal of the Month",
    label: "Best deals",
    image: "689f9.png",
    to: "/shop",
  },
  {
    title: "Fresh & Healthy Organic Food",
    label: "Welcome to Shopery",
    image: "30d52.png",
    to: "/shop",
  },
  {
    title: "Fresh Cauliflower",
    label: "Featured products",
    image: "b162a.png",
    to: "/shop?category=Vegetables",
  },
];
const services = [
  ["b937c.svg", "Free Shipping", "Free shipping with discount"],
  ["a26cc.svg", "Great Support 24/7", "Instant access to Contact"],
  ["3fcbb.svg", "100% Secure Payment", "Secure checkout"],
  ["f43bf.svg", "Money-Back Guarantee", "View our return policy"],
];
</script>
<template>
  <section class="harvest">
    <button
      class="prev"
      aria-label="Previous slide"
      @click="slide = (slide + 2) % 3"
    >
      <img src="/shopery/dd025.svg" alt="" />
    </button>
    <div class="basket">
      <img :src="'/shopery/' + slides[slide].image" alt="" /><b
        v-if="slide === 1"
        >70%<small>OFF</small></b
      >
    </div>
    <div class="pitch">
      <small>{{ slides[slide].label }}</small>
      <h1>{{ slides[slide].title }}</h1>
      <p>Free shipping on all your order. we deliver, you enjoy</p>
      <RouterLink class="cta" :to="slides[slide].to"
        >Shop now <img src="/shopery/15ed7.svg" alt=""
      /></RouterLink>
    </div>
    <button
      class="next"
      aria-label="Next slide"
      @click="slide = (slide + 1) % 3"
    >
      <img src="/shopery/b7512.svg" alt="" />
    </button>
    <div class="dots">
      <button
        v-for="(_, i) in slides"
        :key="i"
        :class="{ active: slide === i }"
        :aria-label="'Show slide ' + (i + 1)"
        @click="slide = i"
      />
    </div>
  </section>
  <section class="benefits">
    <RouterLink
      v-for="([icon, title, sub], i) in services"
      :key="title"
      :to="'/info/' + ['delivery', 'contact', 'faq', 'returns'][i]"
      ><img :src="'/shopery/' + icon" alt="" /><strong>{{ title }}</strong
      ><span>{{ sub }}</span></RouterLink
    >
  </section>
</template>
