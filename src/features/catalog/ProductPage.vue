<script setup>
import { demo } from "../../shared/api";
import ProductPurchase from "./ProductPurchase.vue";
import ProductCard from "./ProductCard.vue";
import "./product.css";
import { useRoute } from "vue-router";
import { useResource } from "../../shared/composables/useResource";
import { computed, ref, watch, inject, onBeforeUnmount, nextTick } from "vue";

import { useVariants } from "./useVariants";

import { product, catalog } from "./catalog.api";
import ProductFeedback from "./ProductFeedback.vue";
import ProductMedia from "./ProductMedia.vue";
import { useProductMeta } from "../../shared/seo/meta";

const route = useRoute();
const { choices, selected } = useVariants();

const tab = ref("Description");
const tabs = ref();
const breadcrumb = inject("productBreadcrumb", null);
onBeforeUnmount(() => {
  if (breadcrumb) breadcrumb.value = null;
});
async function showReviews() {
  tab.value = "Reviews";
  await nextTick();
  tabs.value?.scrollIntoView({ block: "start" });
}
const {
  data: source,
  busy: loading,
  error: err,
} = useResource(() => route.params.id, product);
watch(
  () => route.params.id,
  () => {
    tab.value = "Description";

    choices.value = {};
  },
);
watch(
  () => [route.params.id, route.query.variant],
  ([id, variant]) => {
    choices.value = variant ? { [id]: Number(variant) } : {};
  },
  { immediate: true },
);
const detail = computed(() => selected(source.value));
useProductMeta(detail, route);
watch(source, (item) => {
  if (breadcrumb) breadcrumb.value = item;
});
const { data: related } = useResource(
  () => source.value,
  async (item, signal) => {
    if (!item?.category) return [];
    const result = await catalog(
      demo ? { category: item.category } : { relatedTo: String(item.id) },
      signal,
    );
    return result.items
      .filter((p) => String(p.id) !== String(item.id))
      .slice(0, 4);
  },
);
</script>
<template>
  <p v-if="loading" role="status">{{ $tr("Loading…") }}</p>
  <p v-else-if="err" role="alert">{{ $tr(err) }}</p>
  <section v-else-if="detail" class="product">
    <ProductPurchase
      :key="detail.id"
      :detail="detail"
      @select="choices[detail.id] = $event"
      @reviews="showReviews"
    />
    <nav class="info-tabs" ref="tabs" :aria-label="$tr('Product details')">
      <button
        v-for="name in ['Description', 'Additional Information', 'Reviews']"
        :key="name"
        :aria-pressed="tab === name"
        @click="tab = name"
      >
        {{ $tr(name) }}
      </button>
    </nav>
    <div class="details-copy" v-if="tab !== 'Reviews'">
      <div v-if="tab === 'Description'" class="description">
        <p>{{ detail.description || detail.name }}</p>
        <ul v-if="detail.variants?.length > 1">
          <li v-for="pack in detail.variants" :key="pack.id">
            {{ pack.label }} ·
            {{ pack.stockQuantity ? $tr("In Stock") : $tr("Out of stock") }}
          </li>
        </ul>
      </div>
      <dl v-else class="facts">
        <template
          v-for="[label, value] in [
            ['Unit', detail.unit],
            ['Pack size', detail.variantLabel],
            ['SKU', detail.sku],
            ['Category', detail.category],
            [
              'Stock Status',
              detail.stock
                ? $tr('In Stock') + ' (' + $num(detail.stock) + ')'
                : $tr('Out of stock'),
            ],
            [
              'Rating',
              detail.rating == null
                ? null
                : $num(Math.round(detail.rating * 10) / 10) + ' / 5',
            ],
          ]"
          :key="label"
          ><template v-if="value"
            ><dt>{{ $tr(label) }}</dt>
            <dd>{{ value }}</dd></template
          ></template
        >
      </dl>
      <ProductMedia />
    </div>
    <ProductFeedback
      v-show="tab === 'Reviews'"
      :key="detail.id"
      :product="detail"
    />
    <section v-if="related?.length" class="related">
      <h2>{{ $tr("Related Products") }}</h2>
      <div class="grid">
        <ProductCard v-for="p in related" :key="p.id" :product="p" />
      </div>
    </section>
  </section>
</template>
