<script setup>
import { categoryQuery } from "../catalog/categoryQuery";
import "./home.css";
import CategoryImage from "./CategoryImage.vue";
import HomeEditorial from "./HomeEditorial.vue";
import PromoLabel from "./PromoLabel.vue";
import { useHomepage } from "./useHomepage";
import HomeIntro from "./HomeIntro.vue";
import ProductSection from "./ProductSection.vue";
import HomeImage from "./HomeImage.vue";

import { defineAsyncComponent } from "vue";
import { demo } from "../../shared/api";
import { store } from "../settings/useStoreSettings";
const {
  ready,
  managed,
  slides,
  sides,
  seasons,
  products,
  cards,
  gallery,
  campaigns,
  news,
  reviews,
  error,
  reload,
} = useHomepage();
const HomeStories =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeStories.vue"));
const HomeOffers =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeOffers.vue"));
const sampleGallery = [
  "tomato",
  "greens",
  "cabbage",
  "pepper",
  "salad",
  "orange",
].map((name, id) => ({
  id,
  image: "/home/" + name + ".webp",
  title: "Shop produce",
  target: "/shop",
}));
</script>
<template>
  <div class="market-home">
    <p v-if="error" role="status">
      {{ $tr("Homepage updates unavailable.") }}
      <button @click="reload">{{ $tr("Retry") }}</button>
    </p>
    <template v-if="ready">
      <HomeIntro :entries="slides" :sides="sides" :managed="managed" />
      <section v-if="cards.length">
        <div class="heading">
          <h2>{{ $tr("Popular Categories") }}</h2>
          <RouterLink to="/shop">{{ $tr("View all →") }}</RouterLink>
        </div>
        <div class="category-tiles">
          <RouterLink
            v-for="{ category: c, entry } in cards"
            :key="entry?.id ?? c.id ?? c.name"
            :to="
              entry?.target || {
                path: '/shop',
                query: categoryQuery(c.id, c.name),
              }
            "
          >
            <HomeImage
              v-if="entry?.image || entry?.mobileMedia"
              :row="entry"
              :fallback="c.image?.url"
            />
            <CategoryImage v-else :key="c.image?.url" :image="c.image" />
            {{ entry?.title || c.name }}
            <div v-if="entry?.body">{{ entry.body }}</div>
            <strong>{{ entry?.buttonText }}</strong>
          </RouterLink>
        </div>
      </section>
      <ProductSection
        kind="popular"
        title="Popular Products"
        :picks="products.popular"
      />
      <HomeOffers v-if="HomeOffers" />
      <div v-else-if="campaigns.length" class="campaigns managed">
        <RouterLink v-for="row in campaigns" :key="row.id" :to="row.target">
          <HomeImage :row="row" />
          <small>{{ row.body }}</small>
          <h2>{{ row.title }}</h2>
          <span class="shop-pill">{{
            row.buttonText || $tr("Shop now →")
          }}</span>
        </RouterLink>
      </div>
      <ProductSection kind="deal" title="Hot Deals" :picks="products.deal" />
      <ProductSection
        kind="affordable"
        title="Affordable picks"
        :picks="products.affordable"
      />
      <section
        class="season"
        v-for="season in managed || seasons.length ? seasons : [{}]"
        :key="season.id"
      >
        <HomeImage
          :row="season"
          fallback="/home/fresh.webp"
          sizes="(max-width: 1320px) 100vw, 1320px"
        />
        <small>{{ season.body || store.storeName }}</small>
        <PromoLabel v-if="season.promo" :promo="season.promo" />
        <h2 v-if="demo"><em>37%</em> {{ $tr("OFF") }}</h2>
        <h2 v-else-if="!season.promo || season.title !== season.promo.code">
          {{ season.title || $tr("Fresh market") }}
        </h2>
        <RouterLink class="cta" :to="season.target || '/shop?inStock=1'">{{
          season.buttonText || $tr("Shop now →")
        }}</RouterLink>
      </section>
      <ProductSection
        kind="featured"
        title="Featured Products"
        :picks="products.featured"
      />
      <ProductSection kind="new" title="New Arrivals" :picks="products.new" />
      <ProductSection kind="rated" title="Top rated" :picks="products.rated" />
      <HomeStories v-if="HomeStories" />
      <HomeEditorial v-else :news="news" :reviews="reviews" />
      <section v-if="!managed || gallery.length" class="market-gallery">
        <h2>{{ $tr("Fresh market") }}</h2>
        <div>
          <RouterLink
            v-for="row in managed ? gallery : sampleGallery"
            :key="row.id"
            :to="row.target"
            :aria-label="$tr(row.title)"
          >
            <HomeImage :row="row" sizes="220px" />
            <span v-if="row.title !== $tr('Shop produce') && managed">{{
              row.title
            }}</span>
            <span v-if="row.body">{{ row.body }}</span><strong>{{
              row.buttonText
            }}</strong>
          </RouterLink>
        </div>
      </section>
    </template>
  </div>
</template>
