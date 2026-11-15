<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  base,
  state,
  product,
  catalog,
  categories,
  change,
  money,
  photo,
  api,
} from "./api";
const route = useRoute(),
  router = useRouter(),
  path = route.path,
  items = ref([]),
  detail = ref(),
  cats = ref([]),
  total = ref(0),
  err = ref(""),
  loading = ref(true),
  quantity = ref(1),
  image = ref(0),
  rating = ref(5),
  comment = ref("");
const shown = computed(() =>
  path === "/wishlist" ? state.wishlist : items.value,
);
function filter(key, value) {
  router.push({
    path: "/shop",
    query: { ...route.query, page: 1, [key]: value || undefined },
  });
}
function add(p, n) {
  change(
    "cart",
    p,
    (state.cart.find((x) => x.product.id === p.id)?.quantity || 0) + n,
  );
}
function wish(p) {
  if (base && !state.token)
    return router.push({ path: "/login", query: { next: route.fullPath } });
  change("wishlist", p);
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
    if (route.params.id) detail.value = await product(route.params.id);
    else if (["/", "/shop"].includes(path)) {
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
  <section v-if="path === '/'" class="hero">
    <div>
      <small>THE PRODUCE MARKET</small>
      <h1>Fresh from<br />the market.</h1>
      <p>Seasonal fruit and vegetables for your everyday table.</p>
      <RouterLink class="cta" to="/shop">Shop produce →</RouterLink>
    </div>
    <img
      alt="Fresh harvest of garden vegetables"
      :src="photo('photo-1542838132-92c53300491e', 1100)"
    />
  </section>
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
      <p>{{ detail.stock }} available</p>
      <label
        >Quantity
        <input
          type="number"
          v-model.number="quantity"
          min="1"
          :max="detail.stock" /></label
      ><button
        :disabled="!detail.stock || state.busy || quantity < 1"
        @click="add(detail, quantity)"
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
  <section v-else-if="path === '/cart'">
    <h1>Your cart</h1>
    <article class="line" v-for="x in state.cart" :key="x.product.id">
      <img :src="x.product.images[0]" alt="" /><RouterLink
        :to="'/product/' + x.product.id"
        >{{ x.product.name }}</RouterLink
      ><span>{{ money(x.product.price, x.product.currency) }}</span
      ><label
        >Quantity
        <input
          type="number"
          min="1"
          :value="x.quantity"
          @change="
            change('cart', x.product, Number($event.target.value))
          " /></label
      ><button @click="change('cart', x.product, 0)">Remove</button>
    </article>
    <template v-if="state.cart.length"
      ><p>
        Item subtotal ·
        {{
          money(
            state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
            state.cart[0].product.currency,
          )
        }}
      </p>
      <RouterLink class="cta" to="/checkout">Checkout →</RouterLink></template
    >
    <p v-else>
      Your cart is empty. <RouterLink to="/shop">Browse produce</RouterLink>
    </p>
  </section>
  <section v-else>
    <div class="heading">
      <div>
        <small v-if="path === '/'">SHOP THE HARVEST</small>
        <h2>
          {{
            path === "/wishlist"
              ? "Your wishlist"
              : path === "/"
                ? "Market favourites"
                : "Shop produce"
          }}
        </h2>
      </div>
      <RouterLink v-if="path === '/'" to="/shop">View all →</RouterLink>
    </div>
    <div class="filters" v-if="path === '/shop'">
      <label
        >Category
        <select
          :value="route.query.category || ''"
          @change="filter('category', $event.target.value)"
        >
          <option value="">All produce</option>
          <option v-for="c in cats">{{ c }}</option>
        </select></label
      ><label
        >Sort
        <select
          :value="route.query.sort || ''"
          @change="filter('sort', $event.target.value)"
        >
          <option value="">Featured</option>
          <option value="price">Lowest price</option>
        </select></label
      >
    </div>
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
        <div class="row">
          <b>{{ money(p.price, p.currency) }}</b><button
            :disabled="state.busy || !p.stock"
            @click="add(p, 1)"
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
</template>
