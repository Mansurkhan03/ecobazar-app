<script setup>
import ProductImage from "../catalog/ProductImage.vue";
import "./product.css";
import { useRoute } from "vue-router";
import { useResource } from "../../shared/composables/useResource";
import { computed, ref, watch } from "vue";
import { adjustCart } from "../cart/cart";
import { money } from "../../shared/format/money";
import { useVariants } from "./useVariants";
import { useWishlist } from "../wishlist/useWishlist";
import { product } from "./catalog.api";
import { api, state } from "../../api";
import { useProductMeta } from "../../shared/seo/meta";
import VariantPicker from "./VariantPicker.vue";

const route = useRoute();
const { choices, selected } = useVariants();
const wish = useWishlist();
const quantity = ref(1),
  image = ref(0),
  rating = ref(5),
  comment = ref("");
const {
  data: source,
  busy: loading,
  error: err,
} = useResource(() => route.params.id, product);
watch(
  () => route.params.id,
  () => {
    quantity.value = 1;
    image.value = 0;
    rating.value = 5;
    comment.value = "";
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
async function review() {
  const id = detail.value.id;
  try {
    await api("/products/" + id + "/reviews", "POST", {
      rating: rating.value,
      comment: comment.value,
    });
    if (detail.value?.id !== id) return;
    comment.value = "";
    state.notice = "Review submitted for moderation.";
  } catch (e) {
    state.notice = e.message;
  }
}
</script>
<template>
  <p v-if="loading" role="status">{{ $tr("Loading…") }}</p>
  <p v-else-if="err" role="alert">{{ $tr(err) }}</p>
  <section v-else-if="detail" class="product">
    <div>
      <ProductImage :product="detail" :index="image" priority detail /><button
        v-for="(_, i) in detail.images"
        v-show="detail.images.length > 1"
        @click="image = i"
      >
        {{ $tr("Image") }} {{ i + 1 }}
      </button>
    </div>
    <div>
      <small>{{ detail.category }}</small>
      <h1>{{ detail.name }}</h1>
      <b v-if="detail.stock"
        >{{ money(detail.price, detail.currency) }} / {{ detail.unit }}</b
      ><b v-else>{{ $tr("Out of stock") }}</b>
      <p>{{ detail.description }}</p>
      <VariantPicker
        :product="detail"
        @select="
          choices[detail.id] = $event;
          quantity = 1;
        "
      />
      <p v-if="!detail.variants?.length">
        {{ $num(detail.stock) }} {{ $tr("available") }}
      </p>
      <label
        >{{ $tr("Quantity") }}
        <input
          type="number"
          v-model.number="quantity"
          min="1"
          :max="detail.stock" /></label
      ><button
        :disabled="
          !detail.stock ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > detail.stock
        "
        @click="adjustCart(detail, quantity)"
      >
        {{ $tr("Add to cart") }}
      </button>
      <button @click="wish(detail)">{{ $tr("♡ Wishlist") }}</button>
      <h2>{{ $tr("Reviews") }}</h2>
      <p v-for="r in detail.reviews">{{ r.rating }} / 5 · {{ r.comment }}</p>
      <p v-if="!detail.reviews?.length">
        {{ $tr("No published reviews yet.") }}
      </p>
      <form @submit.prevent="review">
        <label
          >{{ $tr("Rating") }}
          <select v-model="rating">
            <option v-for="n in 5" :value="n">{{ n }}</option>
          </select></label
        ><label
          >{{ $tr("Your review")
          }}<textarea required v-model="comment" /></label
        ><button>{{ $tr("Submit review") }}</button>
      </form>
    </div>
  </section>
</template>
