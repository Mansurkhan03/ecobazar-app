<script setup>
import { categoryQuery } from "./categoryQuery";
import { computed, ref, watch } from "vue";
import ProductImage from "./ProductImage.vue";
import VariantPicker from "./VariantPicker.vue";
import { money } from "../../shared/format/money";
import { adjustCart } from "../cart/cart";
import { useWishlist } from "../wishlist/useWishlist";
import { state } from "../../api";
import "./product.css";
import RatingStars from "./RatingStars.vue";
import { store } from "../settings/useStoreSettings";
const props = defineProps({ detail: Object, quick: Boolean });
const emit = defineEmits(["select", "added", "reviews"]);
const wish = useWishlist();
const image = ref(0),
  quantity = ref(1);
watch(
  () => props.detail.variantId,
  () => (quantity.value = 1),
);
const shareStatus = ref("");
const link = computed(() => {
  const url = new URL(
    "/product/" + encodeURIComponent(props.detail.id),
    location.origin,
  );
  if (props.detail.variantId)
    url.searchParams.set("variant", props.detail.variantId);
  return url.href;
});
watch(link, () => (shareStatus.value = ""));
async function copyLink() {
  try {
    await navigator.clipboard.writeText(link.value);
    shareStatus.value = "Link copied";
  } catch {
    shareStatus.value = "Copy link";
  }
}
const thumbs = ref();
function step(delta) {
  const count = props.detail.images.length;
  image.value = (image.value + delta + count) % count;
  const list = thumbs.value;
  const selected = list.children[image.value];
  list.scrollTop =
    selected.offsetTop - (list.clientHeight - selected.clientHeight) / 2;
}
async function add() {
  await adjustCart(props.detail, quantity.value);
  if (!state.cartError) emit("added");
}
</script>
<template>
  <div class="purchase">
    <div class="gallery">
      <div v-if="detail.images.length > 1" class="photo-rail">
        <button :aria-label="$tr('Previous image')" @click="step(-1)">⌃</button>
        <div ref="thumbs" class="thumbs">
          <button
            v-for="(src, i) in detail.images"
            :key="i"
            :aria-label="$tr('Image') + ' ' + (i + 1)"
            :aria-pressed="image === i"
            @click="image = i"
          >
            <img :src="src" alt="" />
          </button>
        </div>
        <button :aria-label="$tr('Next image')" @click="step(1)">⌄</button>
      </div>
      <ProductImage
        v-if="detail.images.length"
        :product="detail"
        :index="image"
        priority
        detail
      />
    </div>
    <div class="buy">
      <div class="buy-title">
        <component :is="quick ? 'h2' : 'h1'">{{ detail.name }}</component><span
          :class="{ sold: !detail.stock }"
          >{{ $tr(detail.stock ? "In Stock" : "Out of stock") }}</span
        >
      </div>
      <div class="details-line">
        <RatingStars v-if="detail.rating != null" :rating="detail.rating" />
        <button v-if="!quick" class="review-link" @click="emit('reviews')">
          {{ $num(detail.reviews?.length || 0) }} {{ $tr("Reviews") }}
        </button>
        <span v-else-if="detail.reviews?.length"
          >{{ $num(detail.reviews.length) }} {{ $tr("Reviews") }}</span
        >
        <span v-if="detail.sku">SKU: {{ detail.sku }}</span>
      </div>
      <b class="buy-price"
        >{{ money(detail.price, detail.currency)
        }}{{ detail.unit ? " / " + detail.unit : "" }}</b
      >
      <div class="product-links" v-if="!quick">
        <RouterLink to="/"
          ><img src="/shopery/46f4f.svg" alt="" />{{
            store.storeName
          }}</RouterLink
        >
        <div>
          {{ $tr("Share") }}
          <a
            :href="
              'https://t.me/share/url?url=' +
              encodeURIComponent(link) +
              '&text=' +
              encodeURIComponent(detail.name)
            "
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
            ><svg viewBox="0 0 24 24">
              <path d="M2 11L22 3 18 21 10 15 17 8 8 14Z" /></svg
          ></a>
          <a
            :href="
              'mailto:?subject=' +
              encodeURIComponent(detail.name) +
              '&body=' +
              encodeURIComponent(link)
            "
            :aria-label="$tr('Email')"
            ><svg viewBox="0 0 24 24">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M3 6L12 13 21 6" /></svg
          ></a>
          <button :aria-label="$tr('Copy link')" @click="copyLink">
            <svg viewBox="0 0 24 24">
              <path
                d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"
              />
            </svg>
          </button>
        </div>
      </div>
      <input
        v-if="shareStatus === 'Copy link'"
        :aria-label="$tr('Copy link')"
        readonly
        :value="link"
        @focus="$event.target.select()"
      />
      <small v-else-if="shareStatus" role="status">{{
        $tr(shareStatus)
      }}</small>
      <p class="intro-text">{{ detail.description }}</p>
      <VariantPicker :product="detail" @select="emit('select', $event)" />
      <small v-if="!detail.variants?.length"
        >{{ $num(detail.stock) }} {{ $tr("available") }}</small
      >
      <div class="buy-buttons">
        <div class="buy-step">
          <button
            :aria-label="$tr('Decrease quantity')"
            :disabled="!(quantity > 1)"
            @click="quantity--"
          >
            −
          </button>
          <input
            type="number"
            :aria-label="$tr('Quantity')"
            v-model.number="quantity"
            min="1"
            :max="detail.stock"
          />
          <button
            :aria-label="$tr('Increase quantity')"
            :disabled="!(quantity < detail.stock)"
            @click="quantity++"
          >
            +
          </button>
        </div>
        <button
          class="add-bag"
          :disabled="
            !detail.stock ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > detail.stock
          "
          @click="add"
        >
          {{ $tr("Add to cart") }}<img src="/shopery/528ca.svg" alt="" />
        </button>
        <button
          class="wish-toggle"
          :aria-pressed="state.wishlist.some((x) => x.id === detail.id)"
          :aria-label="$tr('♡ Wishlist')"
          @click="wish(detail)"
        >
          ♡
        </button>
      </div>
      <p v-if="quick && state.cartError" role="alert">
        {{ $tr(state.cartError) }}
      </p>
      <RouterLink
        v-if="detail.category"
        :to="{
          path: '/shop',
          query: categoryQuery(detail.categoryId, detail.category),
        }"
        >{{ $tr("Category") }} · {{ detail.category }}</RouterLink
      >
      <RouterLink
        v-if="quick"
        class="full-product"
        :to="{
          path: '/product/' + detail.id,
          query: detail.variantId ? { variant: detail.variantId } : {},
        }"
        >{{ $tr("View product") }} →</RouterLink
      >
    </div>
  </div>
</template>
