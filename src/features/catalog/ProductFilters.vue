<script setup>
import "./catalog.css";
import { ref, computed, watch } from "vue";
import { store } from "../settings/useStoreSettings";
import { useRoute } from "vue-router";

const route = useRoute();
defineProps({ cats: Array, total: Number });
const currency = computed(() => store.currency);
const scale = computed(() =>
  currency.value
    ? 10 **
      new Intl.NumberFormat("en", {
        style: "currency",
        currency: currency.value,
      }).resolvedOptions().maximumFractionDigits
    : 100,
);
const minimum = ref(""),
  maximum = ref("");
const invalid = computed(
  () =>
    minimum.value !== "" &&
    maximum.value !== "" &&
    Number(minimum.value) > Number(maximum.value),
);
watch(
  [() => route.query, scale],
  ([query, unit]) => {
    minimum.value = query.minPrice == null ? "" : Number(query.minPrice) / unit;
    maximum.value = query.maxPrice == null ? "" : Number(query.maxPrice) / unit;
  },
  { immediate: true },
);
function applyPrices() {
  if (invalid.value) return;
  const minor = (price) =>
    price === "" ? undefined : Math.round(Number(price) * scale.value);
  emit("filter", {
    minPrice: minor(minimum.value),
    maxPrice: minor(maximum.value),
  });
}
const filtersOpen = defineModel({ type: Boolean });
const emit = defineEmits(["filter"]);
function filter(key, value) {
  emit("filter", key, value);
}
</script>
<template>
  <button
    class="filter-toggle"
    :aria-expanded="filtersOpen"
    @click="filtersOpen = !filtersOpen"
  >
    {{ $tr("Filter ☷") }}
  </button>
  <div class="sort-bar">
    <label
      >{{ $tr("Sort by:") }}
      <select
        :value="route.query.sort || ''"
        @change="filter('sort', $event.target.value)"
      >
        <option value="">{{ $tr("Featured") }}</option>
        <option value="price">{{ $tr("Lowest price") }}</option>
      </select></label
    ><span
      ><b>{{ $num(total) }}</b> {{ $tr("Results Found") }}</span
    >
  </div>
  <aside v-if="filtersOpen" class="filter-rail">
    <h3>{{ $tr("All Categories") }}</h3>
    <label v-for="c in ['', ...cats]" :key="c"
      ><input
        type="radio"
        name="category"
        :checked="(route.query.category || '') === c"
        @change="filter('category', c)"
      />{{ c || $tr("All produce") }}</label
    >
    <form class="prices" @submit.prevent="applyPrices">
      <h3>{{ $tr("Price") }} · {{ currency }}</h3>
      <label
        >{{ $tr("Minimum price")
        }}<input
          type="number"
          inputmode="decimal"
          v-model="minimum"
          min="0"
          :max="2147483647 / scale"
          :step="1 / scale"
      /></label>
      <label
        >{{ $tr("Maximum price")
        }}<input
          type="number"
          inputmode="decimal"
          v-model="maximum"
          min="0"
          :max="2147483647 / scale"
          :step="1 / scale"
      /></label>
      <p v-if="invalid" role="alert">{{ $tr("Check the price range.") }}</p>
      <button :disabled="invalid || !currency">{{ $tr("Apply price") }}</button>
    </form>
    <label
      ><input
        type="checkbox"
        :checked="route.query.inStock === '1'"
        @change="filter('inStock', $event.target.checked ? '1' : '')"
      />{{ $tr("In stock only") }}</label
    >
    <RouterLink
      v-if="Object.keys(route.query).length && total"
      class="clear"
      to="/shop"
      >{{ $tr("Clear filters") }}</RouterLink
    >
    <div class="sidebar-art" aria-hidden="true"></div>
  </aside>
</template>
