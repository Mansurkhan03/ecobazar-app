<script setup>
import ProductCard from "../catalog/ProductCard.vue";
import PromoLabel from "./PromoLabel.vue";
import HomeImage from "./HomeImage.vue";
defineProps({ picks: Array, title: String, kind: String });
</script>
<template>
  <section
    v-if="picks?.length"
    :class="kind === 'affordable' ? 'deals-grid' : kind"
  >
    <div class="heading">
      <h2>{{ $tr(title) }}</h2>
      <RouterLink
        :to="kind === 'affordable' ? '/shop?sort=price&inStock=1' : '/shop'"
        >{{ $tr("View all →") }}</RouterLink
      >
    </div>
    <div class="grid">
      <ProductCard
        v-for="({ product, entry }, i) in picks"
        :key="product.id"
        :product="product"
        :priority="kind === 'popular' && i === 0"
      >
        <template
          v-if="
            entry &&
            (entry.title !== product.name ||
              entry.body ||
              entry.image ||
              entry.mobileMedia ||
              entry.promo ||
              entry.buttonText)
          "
          #promotion
        >
          <RouterLink
            class="pick"
            :to="entry.target || '/product/' + product.id"
          >
            <HomeImage :row="entry" />
            <strong v-if="entry.title !== product.name">{{
              entry.title
            }}</strong>
            <span>{{ entry.body }}</span>
            <PromoLabel v-if="entry.promo" :promo="entry.promo" />
            <span>{{ entry.buttonText }}</span>
          </RouterLink>
        </template>
      </ProductCard>
    </div>
  </section>
</template>
<style scoped>
.pick {
  color: var(--green);
  padding: 5px;
  overflow-wrap: anywhere;
}
.pick :deep(img) {
  width: 100%;
  object-fit: cover;
}
.pick span {
  display: block;
  font-size: 13px;
}
</style>
