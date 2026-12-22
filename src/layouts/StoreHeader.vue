<script setup>
import { cartCurrency } from "../features/cart/cartCurrency";
import { store } from "../features/settings/useStoreSettings";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { state } from "../api";
import { money } from "../shared/format/money";

const route = useRoute();
const search = ref(""),
  router = useRouter();
const cartCount = computed(() =>
  state.cart.reduce((n, x) => n + x.quantity, 0),
);
watch(
  () => route.query.q,
  (q) => {
    search.value = typeof q === "string" ? q : "";
  },
  { immediate: true },
);
</script>
<template>
  <div class="utility">
    <span
      ><img src="/shopery/3026d.svg" alt="" />{{
        store.storeAddress || store.storeName
      }}</span
    ><span
      >Eng ·
      <RouterLink :to="state.token ? '/account' : '/login'">{{
        state.token ? "My Account" : "Sign In"
      }}</RouterLink>
      /
      <RouterLink v-if="state.token" to="/account/orders"
        >Buyurtmalarim</RouterLink
      ><RouterLink v-else to="/register">Sign Up</RouterLink></span
    >
  </div>
  <header>
    <RouterLink class="brand" to="/"
      ><img src="/shopery/46f4f.svg" alt="" />{{ store.storeName }}</RouterLink
    >
    <form
      class="search"
      @submit.prevent="router.push({ path: '/shop', query: { q: search } })"
    >
      <input
        v-model="search"
        aria-label="Search products"
        placeholder="Search"
      /><button>Search</button>
    </form>
    <nav>
      <RouterLink aria-label="♡ Wishlist" to="/wishlist"
        ><img src="/shopery/f025d.svg" alt="" /></RouterLink
      ><RouterLink
        class="cart-link"
        :aria-busy="state.cartPending > 0"
        :aria-label="'Cart (' + cartCount + ')'"
        to="/cart"
        ><img src="/shopery/528ca.svg" alt="" /><span aria-live="polite"
          >Shopping cart ({{ cartCount }})<b v-if="state.cartPending"
            >Updating…</b
          ><b v-else-if="$route.name !== 'checkout' && cartCurrency">{{
            money(
              state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
              cartCurrency,
            )
          }}</b></span
        ></RouterLink
      >
    </nav>
  </header>
  <nav class="market-nav">
    <RouterLink to="/shop">☰　All Categories</RouterLink
    ><RouterLink to="/">Home</RouterLink><RouterLink to="/shop">Shop</RouterLink
    ><RouterLink to="/info/faq">FAQs</RouterLink
    ><RouterLink to="/info/contact">Contact Us</RouterLink>
  </nav>
</template>
