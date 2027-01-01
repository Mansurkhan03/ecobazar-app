<script setup>
import "./catalog.css";
import RatingStars from "./RatingStars.vue";
import { money } from "../../shared/format/money";
import { ref, computed, watch } from "vue";
import { store } from "../settings/useStoreSettings";
import { useRoute } from "vue-router";

const route = useRoute();
const props = defineProps({
  cats: Array,
  selectedCategory: String,
  total: Number,
  counts: Object,
  ceiling: Number,
  items: Array,
});
const picks = computed(() =>
  props.items
    .filter((p) => p.stock > 0)
    .sort((a, b) => a.price - b.price)
    .slice(0, 3),
);
const tags = computed(() =>
  props.cats
    .filter((c) => !props.counts || props.counts[c] > 0)
    .sort((a, b) => (props.counts?.[b] || 0) - (props.counts?.[a] || 0))
    .slice(0, 10),
);
const allCount = computed(
  () => props.counts && Object.values(props.counts).reduce((a, b) => a + b, 0),
);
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
const limit = computed(
  () =>
    Math.max(
      props.ceiling || 0,
      Number(route.query.maxPrice) || 0,
      Number(route.query.minPrice) || 0,
    ) / scale.value,
);
const low = computed(() => Math.min(limit.value, Number(minimum.value) || 0));
const high = computed(() =>
  maximum.value === ""
    ? limit.value
    : Math.min(limit.value, Number(maximum.value)),
);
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
    {{ $tr("Filter") }}
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M2 6h3m4 0h9M2 14h9m4 0h3" />
      <circle cx="7" cy="6" r="2" />
      <circle cx="13" cy="14" r="2" />
    </svg>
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
    <details open>
      <summary>{{ $tr("All Categories") }}</summary>
      <label v-for="c in ['', ...cats]" :key="c"
        ><input
          type="radio"
          name="category"
          :checked="(props.selectedCategory || '') === c"
          @change="filter('category', c)"
        />{{ c || $tr("All produce")
        }}<span class="category-count" aria-hidden="true" v-if="counts"
          >({{ $num(c ? counts[c] || 0 : allCount) }})</span
        ></label
      >
    </details>
    <details open>
      <summary>
        {{ $tr("Price") }}<small>{{ currency }}</small>
      </summary>
      <form class="prices" @submit.prevent="applyPrices">
        <div
          v-if="limit > 0"
          class="range-track"
          :style="{
            '--start': (low / limit) * 100 + '%',
            '--end': (high / limit) * 100 + '%',
          }"
        >
          <input
            type="range"
            :aria-label="$tr('Lower bound')"
            min="0"
            :max="limit"
            :step="1 / scale"
            :value="low"
            :style="{ zIndex: low === limit ? 2 : 1 }"
            @input="minimum = Math.min($event.target.valueAsNumber, high)"
          />
          <input
            type="range"
            :aria-label="$tr('Upper bound')"
            min="0"
            :max="limit"
            :step="1 / scale"
            :value="high"
            @input="maximum = Math.max($event.target.valueAsNumber, low)"
          />
        </div>
        <div class="price-fields">
          <label
            >{{ $tr("Minimum price")
            }}<input
              type="number"
              inputmode="decimal"
              placeholder="0"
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
              :placeholder="limit ? String(limit) : undefined"
              v-model="maximum"
              min="0"
              :max="2147483647 / scale"
              :step="1 / scale"
          /></label>
        </div>
        <p v-if="invalid" role="alert">{{ $tr("Check the price range.") }}</p>
        <button :disabled="invalid || !currency">
          {{ $tr("Apply price") }}
        </button>
      </form>
      <label
        ><input
          type="checkbox"
          :checked="route.query.inStock === '1'"
          @change="filter('inStock', $event.target.checked ? '1' : '')"
        />{{ $tr("In stock only") }}</label
      >
    </details>
    <details open>
      <summary>{{ $tr("Rating") }}</summary>
      <label v-for="rating in [5, 4, 3, 2, 1]" :key="rating">
        <input
          type="checkbox"
          :checked="Number(route.query.minRating) === rating"
          @change="
            filter('minRating', $event.target.checked ? String(rating) : '')
          "
        />
        <RatingStars :rating="rating" aria-hidden="true" />{{ $num(rating) }}
        {{ rating < 5 ? $tr("and up") : "" }}
      </label>
    </details>
    <details open>
      <summary>{{ $tr("Quick filters") }}</summary>
      <div class="filter-tags">
        <button
          :aria-pressed="route.query.sort === 'price'"
          @click="filter('sort', route.query.sort === 'price' ? '' : 'price')"
        >
          {{ $tr("Lowest price") }}
        </button>
        <button
          v-for="t in tags"
          :key="t"
          :aria-pressed="props.selectedCategory === t"
          @click="filter('category', props.selectedCategory === t ? '' : t)"
        >
          {{ t }}
        </button>
      </div>
    </details>
    <RouterLink
      v-if="Object.keys(route.query).length && total"
      class="clear"
      to="/shop"
      >{{ $tr("Clear filters") }}</RouterLink
    >
    <RouterLink class="sidebar-art" to="/shop?inStock=1&sort=price"
      ><strong>{{ $tr("Lowest price") }}</strong
      ><span>{{ $tr("Shop Now →") }}</span></RouterLink
    >
    <section v-if="picks.length" class="budget-picks">
      <h3>{{ $tr("Affordable picks") }}</h3>
      <RouterLink
        v-for="p in picks"
        :key="p.id"
        :to="{
          path: '/product/' + p.id,
          query: p.variantId ? { variant: p.variantId } : {},
        }"
      >
        <img
          v-if="p.images?.length"
          :src="p.images[0]"
          alt=""
          loading="lazy"
          width="80"
          height="80"
        />
        <span
          >{{ p.name }}<b>{{ money(p.price, p.currency) }}</b
          ><RatingStars v-if="p.rating != null" :rating="p.rating"
        /></span>
      </RouterLink>
    </section>
  </aside>
</template>
