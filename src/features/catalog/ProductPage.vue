<script setup>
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
} = useResource(
  () => route.params.id,
  async (id) => {
    const item = await product(id);
    return {
      ...item,
      variants: item.variants?.filter((v) => v.isActive !== false),
    };
  },
);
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
  <p v-if="loading" role="status">Loading…</p>
  <p v-else-if="err" role="alert">{{ err }}</p>
  <section v-else-if="detail" class="product">
    <div>
      <img :src="detail.images[image]" :alt="detail.name" /><button
        v-for="(_, i) in detail.images"
        v-show="detail.images.length > 1"
        @click="image = i"
      >
        Image {{ i + 1 }}
      </button>
    </div>
    <div>
      <small>{{ detail.category }}</small>
      <h1>{{ detail.name }}</h1>
      <b>{{ money(detail.price, detail.currency) }} / {{ detail.unit }}</b>
      <p>{{ detail.description }}</p>
      <VariantPicker
        :product="detail"
        @select="
          choices[detail.id] = $event;
          quantity = 1;
        "
      />
      <p v-if="!detail.variants?.length">{{ detail.stock }} available</p>
      <label
        >Quantity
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
        Add to cart
      </button>
      <button @click="wish(detail)">♡ Wishlist</button>
      <h2>Reviews</h2>
      <p v-for="r in detail.reviews">{{ r.rating }} / 5 · {{ r.comment }}</p>
      <p v-if="!detail.reviews?.length">No published reviews yet.</p>
      <form @submit.prevent="review">
        <label
          >Rating
          <select v-model="rating">
            <option v-for="n in 5" :value="n">{{ n }}</option>
          </select></label
        ><label>Your review<textarea required v-model="comment" /></label
        ><button>Submit review</button>
      </form>
    </div>
  </section>
</template>
