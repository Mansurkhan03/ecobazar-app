<script setup>
import { productOffer } from "../catalog/productOffer";
import { base } from "../../shared/api";
import { money } from "../../shared/format/money";
import HomeIntro from "./HomeIntro.vue";
import HomeStories from "./HomeStories.vue";
import HomeOffers from "./HomeOffers.vue";
import CatalogPage from "../catalog/CatalogPage.vue";
</script>
<template>
  <HomeIntro /><CatalogPage home v-slot="{ items }">
    <HomeOffers />
    <section v-if="items.length" class="featured">
      <h2>Featured Products</h2>
      <div class="grid">
        <RouterLink
          v-for="p in items.slice(0, 4).map((item) => productOffer(item))"
          :key="p.id"
          class="card"
          :to="'/product/' + p.id"
          ><img :src="p.images[0]" :alt="p.name" />
          <h3>{{ p.name }}</h3>
          <b>{{
            p.stock ? money(p.price, p.currency) : "Out of stock"
          }}</b></RouterLink
        >
      </div>
    </section>
    <HomeStories v-if="!base" />
  </CatalogPage>
</template>
