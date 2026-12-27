<script setup>
import CatalogGrid from "../catalog/CatalogGrid.vue";
import { productOffer } from "../catalog/productOffer";
import { defineAsyncComponent } from "vue";
import { demo } from "../../shared/api";
import { money } from "../../shared/format/money";
const HomeIntro =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeIntro.vue"));
const HomeStories =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeStories.vue"));
const HomeOffers =
  import.meta.env.DEV &&
  demo &&
  defineAsyncComponent(() => import("../../demo/HomeOffers.vue"));
</script>
<template>
  <HomeIntro v-if="HomeIntro" /><CatalogGrid home v-slot="{ items }">
    <HomeOffers v-if="HomeOffers" />
    <section v-if="items.length" class="featured">
      <h2>{{ $tr("Featured Products") }}</h2>
      <div class="grid">
        <RouterLink
          v-for="p in items.slice(0, 4).map((item) => productOffer(item))"
          :key="p.id"
          class="card"
          :to="'/product/' + p.id"
          ><img
            loading="lazy"
            width="260"
            height="200"
            :src="p.images[0]"
            :alt="p.name"
          />
          <h3>{{ p.name }}</h3>
          <b>{{
            p.stock ? money(p.price, p.currency) : $tr("Out of stock")
          }}</b></RouterLink
        >
      </div>
    </section>
    <HomeStories v-if="HomeStories" />
  </CatalogGrid>
</template>
