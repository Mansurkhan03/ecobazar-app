<script setup>
import "./home.css";
import HomeEditorial from "./HomeEditorial.vue";
import PromoLabel from "./PromoLabel.vue";
import { useHomepage } from "./useHomepage";
import HomeIntro from "./HomeIntro.vue";
import CatalogGrid from "../catalog/CatalogGrid.vue";
import ProductCard from "../catalog/ProductCard.vue";
import { productOffer } from "../catalog/productOffer";
import { defineAsyncComponent } from "vue";
import { demo } from "../../shared/api";
import { store } from "../settings/useStoreSettings";
const { hero, side, season, campaigns, news, reviews, error, reload } = useHomepage();
const HomeStories =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeStories.vue"));
const HomeOffers =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeOffers.vue"));
function cover(category, items) {
  const name = category.toLowerCase();
  const match = [
    [/vegetable|sabzavot|овощ/, "vegetables"],
    [/fruit|meva|фрукт/, "fruit"],
    [/bread|non mahsulot|хлеб/, "bread"],
    [/meat|go[‘’']?sht|мяс/, "meat"],
    [/drink|ichimlik|напит/, "drinks"],
    [/oil|масло/, "oil"],
    [/snack/, "snacks"],
    [/health|здоров/, "health"],
    [/bakery/, "baking"],
    [/soap|мыло/, "soap"],
    [/cooking/, "pantry"],
  ].find(([pattern]) => pattern.test(name));
  return match
    ? "/home/" + match[1] + ".webp"
    : items.find((p) => p.category === category && p.images?.length)
        ?.images[0] || "/home/fruit-pack.webp";
}
function affordable(items) {
  return items
    .map((p) => productOffer(p))
    .filter((p) => p.stock > 0)
    .sort((a, b) => a.price - b.price)
    .slice(0, items.length >= 12 ? 12 : 7);
}
</script>
<template>
  <div class="market-home">
    <HomeIntro :hero="hero" :side="side" />
    <p v-if="error" role="status">
      {{ $tr("Homepage updates unavailable.") }}
      <button @click="reload">{{ $tr("Retry") }}</button>
    </p>
    <CatalogGrid home>
      <template #categories="{ cats, items }">
        <section v-if="cats.length">
          <div class="heading">
            <h2>{{ $tr("Popular Categories") }}</h2>
            <RouterLink to="/shop">{{ $tr("View all →") }}</RouterLink>
          </div>
          <div class="category-tiles">
            <RouterLink
              v-for="c in cats.slice(0, 12)"
              :key="c"
              :to="{ path: '/shop', query: { category: c } }"
            >
              <img :src="cover(c, items)" alt="" loading="lazy" />{{
                c
              }}</RouterLink>
          </div>
        </section>
      </template>
      <template #default="{ items }">
        <HomeOffers v-if="HomeOffers" />
        <div v-else-if="campaigns.length" class="campaigns">
          <RouterLink
            v-for="row in campaigns"
            :key="row.id"
            :to="row.target"
            :style="
              row.image
                ? {
                    backgroundImage:
                      'linear-gradient(#0007,transparent),url(' +
                      row.image +
                      ')',
                    color: 'white',
                  }
                : {}
            "
          >
            <small>{{ $tr(row.body) }}</small>
            <h2>{{ $tr(row.title) }}</h2>
            <span class="shop-pill">{{ $tr("Shop now →") }}</span>
          </RouterLink>
        </div>
        <section
          class="deals-grid"
          v-if="items.length >= 4 && affordable(items).length"
        >
          <div class="heading">
            <h2>{{ $tr("Affordable picks") }}</h2>
            <RouterLink to="/shop?sort=price&inStock=1">{{
              $tr("View all →")
            }}</RouterLink>
          </div>
          <div class="grid">
            <ProductCard
              v-for="item in affordable(items)"
              :key="item.id"
              :product="item"
            />
          </div>
        </section>
        <section class="season">
          <small>{{ store.storeName }}</small>
          <PromoLabel v-if="season" :promo="season.promo" />
          <h2 v-else-if="demo"><em>37%</em> {{ $tr("OFF") }}</h2>
          <h2 v-else>{{ $tr("Fresh market") }}</h2>
          <RouterLink class="cta" :to="season?.target || '/shop?inStock=1'">{{
            $tr("Shop now →")
          }}</RouterLink>
        </section>
        <section v-if="items.length" class="featured">
          <div class="heading">
            <h2>{{ $tr("Featured Products") }}</h2>
            <RouterLink to="/shop">{{ $tr("View all →") }}</RouterLink>
          </div>
          <div class="grid">
            <ProductCard
              v-for="p in items.slice(-5)"
              :key="p.id"
              :product="p"
            />
          </div>
        </section>
        <HomeStories v-if="HomeStories" /><HomeEditorial
          v-else
          :news="news"
          :reviews="reviews"
        />
        <section class="market-gallery">
          <h2>{{ $tr("Fresh market") }}</h2>
          <div>
            <RouterLink
              v-for="image in [
                'tomato',
                'greens',
                'cabbage',
                'pepper',
                'salad',
                'orange',
              ]"
              :key="image"
              to="/shop"
              :aria-label="$tr('Shop produce')"
              ><img :src="'/home/' + image + '.webp'" alt="" loading="lazy"
            /></RouterLink>
          </div>
        </section> </template
    ></CatalogGrid>
  </div>
</template>
