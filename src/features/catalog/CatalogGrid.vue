<script setup>
import { useRoute, useRouter } from "vue-router";
import { useResource } from "../../shared/composables/useResource";
import { ref } from "vue";
import { catalog, categories } from "./catalog.api";
import ProductCard from "./ProductCard.vue";
const route = useRoute();
const router = useRouter();
const filtersOpen = ref(true);
defineProps({ home: Boolean, filters: Object });
const {
  data,
  busy: loading,
  error: err,
} = useResource(
  () => route.query,
  async (query, signal) => {
    const [result, cats] = await Promise.all([
      catalog(query, signal),
      categories(signal),
    ]);
    return { ...result, cats };
  },
);
function filter(key, value) {
  const patch = typeof key === "string" ? { [key]: value || undefined } : key;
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
  <section
    v-else-if="data"
    :class="{
      introduction: home,
      'shop-list': !home,
      'filters-hidden': !filtersOpen,
    }"
  >
    <div class="heading">
      <div>
        <h2>{{ $tr(home ? "Introducing Our Products" : "Shop produce") }}</h2>
      </div>
      <RouterLink v-if="home" to="/shop">{{ $tr("View all →") }}</RouterLink>
    </div>
    <nav class="category-tabs" v-if="home">
      <RouterLink to="/">{{ $tr("All") }}</RouterLink><RouterLink
        v-for="c in data.cats"
        :key="c"
        :to="{ path: '/shop', query: { category: c } }"
        >{{ c }}</RouterLink
      >
    </nav>
    <component
      v-else
      :is="filters"
      :cats="data.cats"
      :total="data.total"
      v-model="filtersOpen"
      @filter="filter"
    />
    <div class="grid">
      <ProductCard
        v-for="(p, index) in data.items"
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
    <nav v-if="data.total > 12">
      <button
        v-for="n in Math.ceil(data.total / 12)"
        :key="n"
        @click="filter('page', n)"
      >
        {{ n }}
      </button>
    </nav>
  </section>
  <slot :items="data?.items || []" />
</template>
