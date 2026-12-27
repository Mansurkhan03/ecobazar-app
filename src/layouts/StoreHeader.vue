<script setup>
import LanguagePicker from "../shared/i18n/LanguagePicker.vue";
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
      ><LanguagePicker />
      <RouterLink :to="state.token ? '/account' : '/login'">{{
        $tr(state.token ? "My Account" : "Sign In")
      }}</RouterLink>
      /
      <RouterLink v-if="state.token" to="/account/orders">{{
        $tr("My orders")
      }}</RouterLink><RouterLink v-else to="/register">{{
        $tr("Sign Up")
      }}</RouterLink></span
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
        :aria-label="$tr('Search products')"
        :placeholder="$tr('Search')"
      /><button>{{ $tr("Search") }}</button>
    </form>
    <nav>
      <RouterLink :aria-label="$tr('♡ Wishlist')" to="/wishlist"
        ><img src="/shopery/f025d.svg" alt="" /></RouterLink
      ><RouterLink
        class="cart-link"
        :aria-busy="state.cartPending > 0"
        :aria-label="$tr('Cart') + ' (' + $num(cartCount) + ')'"
        to="/cart"
        ><img src="/shopery/528ca.svg" alt="" /><span aria-live="polite"
          >{{ $tr("Shopping cart (") }}{{ $num(cartCount) }})<b
            v-if="state.cartPending"
            >{{ $tr("Updating…") }}</b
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
    <RouterLink to="/shop">{{
      $tr("☰ All Categories")
    }}</RouterLink><RouterLink to="/">{{ $tr("Home") }}</RouterLink
    ><RouterLink to="/shop">{{ $tr("Shop") }}</RouterLink
    ><RouterLink to="/info/faq">{{ $tr("FAQs") }}</RouterLink
    ><RouterLink to="/info/contact">{{ $tr("Contact Us") }}</RouterLink>
  </nav>
</template>
