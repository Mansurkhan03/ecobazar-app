<script setup>
import "./catalog.css";
import { useRoute } from "vue-router";

const route = useRoute();
defineProps({ cats: Array, total: Number });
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
    <div class="sidebar-art" aria-hidden="true"></div>
  </aside>
</template>
