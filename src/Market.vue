<script setup>
import { useProductMeta } from "./seo";
import VariantPicker from "./VariantPicker.vue";
import HomeIntro from "./HomeIntro.vue";
import HomeStories from "./HomeStories.vue";
import HomeOffers from "./HomeOffers.vue";
import { ref, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  base,
  state,
  product,
  catalog,
  categories,
  adjustCart,
  setQuantity,
  toggleWishlist,
  money,
  api,
} from "./api";
const route = useRoute(),
  router = useRouter(),
  path = route.path,
  items = ref([]),
  source = ref(),
  cats = ref([]),
  total = ref(0),
  err = ref(""),
  loading = ref(true),
  quantity = ref(1),
  image = ref(0),
  rating = ref(5),
  comment = ref("");
const filtersOpen = ref(true);
const choices = ref({});
function selected(p) {
  const v =
    p?.variants?.find(
      (v) => v.id === choices.value[p.id] && v.stockQuantity > 0,
    ) ??
    p?.variants?.find((v) => v.stockQuantity > 0) ??
    p?.variants?.[0];
  return v
    ? {
        ...p,
        variantId: v.id,
        variantLabel: v.label,
        sku: v.sku,
        price: v.price,
        stock: v.stockQuantity,
        unit: v.unit,
      }
    : p;
}
const detail = computed(() => selected(source.value));
useProductMeta(detail);
const shown = computed(() =>
  (path === "/wishlist" ? state.wishlist : items.value).map(selected),
);
function filter(key, value) {
  router.push({
    path: "/shop",
    query: { ...route.query, page: 1, [key]: value || undefined },
  });
}
function editQuantity(line, input) {
  const value = input.valueAsNumber;
  input.value = line.quantity;
  setQuantity(line.product, value > 0 ? value : NaN);
}
function wish(p) {
  if (base && !state.token)
    return router.push({ path: "/login", query: { next: route.fullPath } });
  toggleWishlist(p);
}
async function review() {
  try {
    await api("/products/" + detail.value.id + "/reviews", "POST", {
      rating: rating.value,
      comment: comment.value,
    });
    comment.value = "";
    state.notice = "Review submitted for moderation.";
  } catch (e) {
    state.notice = e.message;
  }
}
onMounted(async () => {
  try {
    if (route.params.id) {
      const item = await product(route.params.id);
      source.value = {
        ...item,
        variants: item.variants?.filter((v) => v.isActive !== false),
      };
    } else if (["/", "/shop"].includes(path)) {
      const [result, list] = await Promise.all([
        catalog(route.query),
        categories(),
      ]);
      items.value = result.items;
      total.value = result.total;
      cats.value = list;
    }
  } catch (e) {
    err.value = e.message;
  } finally {
    loading.value = false;
  }
});
</script>
<template>
  <HomeIntro v-if="path === '/'" />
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
  <section v-else-if="path === '/wishlist'" class="commerce-list">
    <h1>My Wishlist</h1>
    <div v-if="shown.length" class="list-box">
      <div class="wish-row column-head">
        <span>Product</span><span>Price</span><span>Stock Status</span
        ><span></span>
      </div>
      <article v-for="p in shown" :key="p.id" class="wish-row">
        <RouterLink class="item-name" :to="'/product/' + p.id"
          ><img :src="p.images[0]" alt="" />
          <h3>{{ p.name }}</h3></RouterLink
        >
        <div>
          <VariantPicker :product="p" @select="choices[p.id] = $event" /><b>{{
            money(p.price, p.currency)
          }}</b>
        </div>
        <span
          ><em :class="{ sold: !p.stock }">{{
            p.stock ? "In Stock" : "Out of Stock"
          }}</em></span
        >
        <div class="actions">
          <button :disabled="!p.stock" @click="adjustCart(p, 1)">
            Add to Cart</button
          ><button
            class="cross"
            :aria-label="'Remove ' + p.name"
            @click="wish(p)"
          >
            ×
          </button>
        </div>
      </article>
    </div>
    <p v-else>
      Your wishlist is empty. <RouterLink to="/shop">Browse produce</RouterLink>
    </p>
  </section>
  <section v-else-if="path === '/cart'" class="commerce-list">
    <h1>My Shopping Cart</h1>
    <div v-if="state.cart.length" class="order-layout">
      <div class="list-box">
        <div class="basket-row column-head">
          <span>Product</span><span>Price</span><span>Quantity</span
          ><span>Subtotal</span><span></span>
        </div>
        <article
          class="basket-row"
          v-for="x in state.cart"
          :key="x.product.variantId ?? x.product.id"
        >
          <RouterLink class="item-name" :to="'/product/' + x.product.id"
            ><img :src="x.product.images[0]" alt="" />{{ x.product.name }}
            {{ x.product.variantLabel }}</RouterLink
          ><span>{{ money(x.product.price, x.product.currency) }}</span>
          <div class="stepper">
            <button
              aria-label="Decrease quantity"
              :disabled="x.quantity <= 1"
              @click="adjustCart(x.product, -1)"
            >
              −</button
            ><input
              aria-label="Quantity"
              type="number"
              min="1"
              :max="x.product.stock"
              :value="x.quantity"
              @change="editQuantity(x, $event.target)"
            /><button
              aria-label="Increase quantity"
              :disabled="x.quantity >= x.product.stock"
              @click="adjustCart(x.product, 1)"
            >
              +
            </button>
          </div>
          <b>{{
            money(x.product.price * x.quantity, x.product.currency)
          }}</b><button
            class="cross"
            aria-label="Remove"
            @click="setQuantity(x.product, 0)"
          >
            ×
          </button>
        </article>
        <RouterLink class="return" to="/shop">Return to shop</RouterLink>
      </div>
      <aside class="summary-box">
        <h2>Cart Total</h2>
        <p>
          Subtotal
          <b>{{
            money(
              state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
              state.cart[0].product.currency,
            )
          }}</b>
        </p>
        <p>Shipping <span>Calculated at checkout</span></p>
        <RouterLink class="cta" to="/checkout">Proceed to Checkout</RouterLink>
      </aside>
    </div>
    <p v-else-if="state.cartPending" role="status">Loading cart…</p>
    <p v-else-if="state.cartReady">
      Your cart is empty. <RouterLink to="/shop">Browse produce</RouterLink>
    </p>
  </section>
  <section
    v-else
    :class="{
      introduction: path === '/',
      'shop-list': path === '/shop',
      'filters-hidden': !filtersOpen,
    }"
  >
    <div class="heading">
      <div>
        <h2>
          {{
            path === "/wishlist"
              ? "Your wishlist"
              : path === "/"
                ? "Introducing Our Products"
                : "Shop produce"
          }}
        </h2>
      </div>
      <RouterLink v-if="path === '/'" to="/shop">View all →</RouterLink>
    </div>
    <nav class="category-tabs" v-if="path === '/'">
      <RouterLink to="/">All</RouterLink
      ><RouterLink
        v-for="c in cats"
        :key="c"
        :to="{ path: '/shop', query: { category: c } }"
        >{{ c }}</RouterLink
      >
    </nav>
    <template v-if="path === '/shop'"
      ><button
        class="filter-toggle"
        :aria-expanded="filtersOpen"
        @click="filtersOpen = !filtersOpen"
      >
        Filter　☷
      </button>
      <div class="sort-bar">
        <label
          >Sort by:
          <select
            :value="route.query.sort || ''"
            @change="filter('sort', $event.target.value)"
          >
            <option value="">Featured</option>
            <option value="price">Lowest price</option>
          </select></label
        ><span
          ><b>{{ total }}</b> Results Found</span
        >
      </div>
      <aside v-if="filtersOpen" class="filter-rail">
        <h3>All Categories</h3>
        <label v-for="c in ['', ...cats]" :key="c"
          ><input
            type="radio"
            name="category"
            :checked="(route.query.category || '') === c"
            @change="filter('category', c)"
          />{{ c || "All produce" }}</label
        >
        <div class="sidebar-art" aria-hidden="true"></div></aside
    ></template>
    <div class="grid">
      <article class="card" v-for="p in shown" :key="p.id">
        <button
          class="heart"
          :aria-label="'Save or remove ' + p.name"
          :aria-pressed="state.wishlist.some((x) => x.id === p.id)"
          @click="wish(p)"
        >
          ♡</button
        ><RouterLink :to="'/product/' + p.id"
          ><img loading="lazy" :src="p.images[0]" :alt="p.name" /><small
            >{{ p.category }} · {{ p.unit }}</small
          >
          <h3>{{ p.name }}</h3></RouterLink
        >
        <VariantPicker :product="p" @select="choices[p.id] = $event" />
        <div class="row">
          <b>{{ money(p.price, p.currency) }}</b><button
            :disabled="!p.stock"
            @click="adjustCart(p, 1)"
          >
            + Add
          </button>
        </div>
      </article>
    </div>
    <p v-if="!shown.length">
      {{
        path === "/wishlist"
          ? "Your wishlist is empty."
          : "No matching products."
      }}
    </p>
    <nav v-if="total > 12">
      <button v-for="n in Math.ceil(total / 12)" @click="filter('page', n)">
        {{ n }}
      </button>
    </nav>
  </section>
  <HomeOffers v-if="path === '/'" />
  <section v-if="path === '/' && items.length" class="featured">
    <h2>Featured Products</h2>
    <div class="grid">
      <RouterLink
        v-for="p in items.slice(0, 4)"
        :key="p.id"
        class="card"
        :to="'/product/' + p.id"
        ><img :src="p.images[0]" :alt="p.name" />
        <h3>{{ p.name }}</h3>
        <b>{{ money(p.price, p.currency) }}</b></RouterLink
      >
    </div>
  </section>
  <HomeStories v-if="path === '/' && !base" />
</template>
