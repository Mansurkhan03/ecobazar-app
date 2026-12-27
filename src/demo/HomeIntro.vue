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
      :aria-label="$tr('Previous slide')"
      @click="slide = (slide + 2) % 3"
    >
      <img src="/shopery/dd025.svg" alt="" />
    </button>
    <div class="basket">
      <img :src="'/shopery/' + slides[slide].image" alt="" /><b
        v-if="slide === 1"
        >70%<small>{{ $tr("OFF") }}</small></b
      >
    </div>
    <div class="pitch">
      <small>{{ $tr(slides[slide].label) }}</small>
      <h1>{{ $tr(slides[slide].title) }}</h1>
      <p>{{ $tr("Free shipping on all your order. we deliver, you enjoy") }}</p>
      <RouterLink class="cta" :to="slides[slide].to"
        >{{ $tr("Shop now") }} <img src="/shopery/15ed7.svg" alt=""
      /></RouterLink>
    </div>
    <button
      class="next"
      :aria-label="$tr('Next slide')"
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
      ><img :src="'/shopery/' + icon" alt="" /><strong>{{ $tr(title) }}</strong
      ><span>{{ $tr(sub) }}</span></RouterLink
    >
  </section>
</template>

<style>
.harvest {
  position: relative;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  align-items: center;
  min-height: clamp(400px, 36.5vw, 700px);
  color: #002603;
}
.basket {
  position: relative;
}
.basket > img {
  display: block;
  width: 100%;
  object-fit: contain;
  max-height: 480px;
}
.basket > b {
  position: absolute;
  right: 3%;
  top: 16%;
  border-radius: 50%;
  background: #ff8a00;
  color: white;
  width: clamp(52px, 5vw, 100px);
  aspect-ratio: 1;
  display: grid;
  align-content: center;
  text-align: center;
  line-height: 1.1;
  font-size: clamp(17px, 1.7vw, 32px);
}
.basket small {
  font-size: 0.52em;
}
.pitch {
  padding: 1rem;
}
.pitch small,
.bestdeal > small {
  color: #008e08;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.pitch h1 {
  font:
    600 clamp(32px, 3vw, 60px)/1.18 Poppins,
    sans-serif;
  margin: 10px 0;
  max-width: 9em;
}
.pitch p {
  color: #618062;
  margin: 1rem 0 2rem;
}
.harvest > button {
  position: absolute;
  background: white;
  padding: 0;
  border: 0;
  display: grid;
  z-index: 1;
  width: 36px;
}
.harvest > button img {
  width: 100%;
}
.prev {
  left: -4vw;
}
.next {
  right: -4vw;
}
.dots {
  display: flex;
  gap: 5px;
  position: absolute;
  bottom: 4%;
  left: 50%;
  transform: translateX(-50%);
}
.dots button {
  padding: 0;
  width: 9px;
  height: 9px;
  background: #b4ccb4;
}
.dots .active {
  width: 19px;
  background: var(--green);
}
.benefits {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 2rem 0 -4rem;
  position: relative;
  z-index: 1;
}
.benefits a {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 6px;
  padding: clamp(16px, 2vw, 40px);
  border: 1px solid #dae5da;
  background: white;
}
.benefits a:first-child {
  background: var(--green);
  color: white;
  border-radius: 8px 0 0 8px;
}
.benefits a:last-child {
  border-radius: 0 8px 8px 0;
}
.benefits img {
  height: 42px;
  max-width: 70px;
  object-fit: contain;
  margin-bottom: 9px;
}
.benefits span {
  font-size: 13px;
}
@media (max-width: 760px) {
  .harvest {
    grid-template-columns: 1fr;
    min-height: 0;
    padding: 2rem 0;
    text-align: center;
  }
  .basket {
    width: 80%;
    margin: auto;
  }
  .basket > img {
    height: 200px;
  }
  .pitch h1 {
    margin-inline: auto;
  }
  .pitch p {
    margin: 8px 0 14px;
  }
  .dots {
    bottom: 4px;
  }
  .benefits {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-bottom: -2rem;
  }
  .benefits a {
    padding: 14px;
  }
  .benefits img {
    height: 30px;
  }
}
</style>
