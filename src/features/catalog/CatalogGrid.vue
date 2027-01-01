<script setup>
import { useRoute, useRouter } from "vue-router";
import { useResource } from "../../shared/composables/useResource";
import { ref } from "vue";
import { catalog, categories } from "./catalog.api";
import ProductCard from "./ProductCard.vue";
const route = useRoute();
const router = useRouter();
const filtersOpen = ref(
  !window.matchMedia("(max-width: 800px)").matches ||
    [
      "categoryId",
      "category",
      "minPrice",
      "maxPrice",
      "inStock",
      "minRating",
    ].some((key) => route.query[key] != null),
);
const props = defineProps({ home: Boolean, filters: Object });
const {
  data,
  busy: loading,
  error: err,
} = useResource(
  () => route.query,
  async (query, signal) => {
    const [result, cats] = await Promise.all([
      catalog(props.home ? query : { ...query, facets: "1" }, signal),
      categories(signal),
    ]);
    const selectedCategory = query.categoryId
      ? cats.find((c) => String(c.id) === query.categoryId)?.name
      : query.category;
    return { ...result, cats, selectedCategory };
  },
);
function filter(key, value) {
  const patch = typeof key === "string" ? { [key]: value || undefined } : key;
  if (key === "category") {
    const id = data.value.cats.find((c) => c.name === value)?.id;
    patch.categoryId = id;
    if (id) patch.category = undefined;
  }
  router.push({
    name: "shop",
    query: { ...route.query, page: 1, ...patch },
  });
}
</script>
<template>
  <p v-if="loading" role="status">{{ $tr("Loading…") }}</p>
  <p v-else-if="err" role="alert">
    {{ $tr(err) }}
    <RouterLink to="/shop">{{ $tr("Clear filters") }}</RouterLink>
  </p>
  <slot
    v-else-if="data && home"
    name="categories"
    :cats="data.cats.filter((c) => c.isFeatured !== false).slice(0, 12)"
  />
  <section
    v-if="data"
    :class="{ 'shop-list': !home, 'filters-hidden': !filtersOpen }"
  >
    <div class="heading">
      <h2>{{ $tr(home ? "Popular Products" : "Shop produce") }}</h2>
      <RouterLink v-if="home" to="/shop">{{ $tr("View all →") }}</RouterLink>
    </div>
    <component
      v-if="!home"
      :is="filters"
      :cats="data.cats.map((c) => c.name)"
      :selected-category="data.selectedCategory"
      :total="data.total"
      :counts="data.categoryCounts"
      :ceiling="data.priceCeiling"
      :items="data.items"
      v-model="filtersOpen"
      @filter="filter"
    />
    <div class="grid">
      <ProductCard
        v-for="(p, index) in home ? data.items.slice(0, 10) : data.items"
        :priority="index === 0"
        :key="p.id"
        :product="p"
      />
    </div>
    <p v-if="!data.items.length">
      {{ $tr("No matching products.") }}
      <RouterLink v-if="!home && Object.keys(route.query).length" to="/shop">{{
        $tr("Clear filters")
      }}</RouterLink>
    </p>
    <nav v-if="!home && data.total > 12">
      <button
        v-for="n in Math.ceil(data.total / 12)"
        :key="n"
        :aria-current="n === Number(route.query.page || 1) ? 'page' : undefined"
        @click="filter('page', n)"
      >
        {{ n }}
      </button>
    </nav>
  </section>
  <slot v-if="data || err" :items="data?.items || []" />
</template>
