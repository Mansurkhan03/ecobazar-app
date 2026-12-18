<script setup>
import { computed, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { state, sync, money, loadCart } from "./api";
const search = ref(""),
  router = useRouter();
const cartCount = computed(() =>
  state.cart.reduce((n, x) => n + x.quantity, 0),
);
onMounted(() =>
  sync().catch((error) => {
    if (error.name !== "AbortError") state.notice = error.message;
  }),
);
</script>
<template>
  <a class="skip" href="#main" @click.prevent="$refs.main.focus()"
    >Skip to content</a
  >
  <div class="utility">
    <span
      ><img src="/shopery/3026d.svg" alt="" />Store Location: Lincoln- 344,
      Illinois, Chicago, USA</span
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
      ><img src="/shopery/46f4f.svg" alt="" />Ecobazar</RouterLink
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
          ><b v-else-if="$route.path !== '/checkout'">{{
            money(
              state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
              state.cart[0]?.product.currency || "USD",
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
  <nav v-if="$route.path !== '/'" class="crumb" aria-label="Breadcrumb">
    <RouterLink to="/">Home</RouterLink><span aria-hidden="true">›</span
    ><span>{{
      {
        shop: "Shop",
        product: "Product details",
        cart: "Shopping cart",
        login: "Sign in",
        register: "Create account",
        orders: "Order details",
        account:
          $route.path === "/account/orders" ? "Buyurtmalarim" : "My Account",
        recover: "Recover password",
        reset: "Reset password",
      }[$route.path.split("/")[1]] ||
      $route.params.slug ||
      $route.path.slice(1)
    }}</span>
  </nav>
  <main id="main" ref="main" tabindex="-1">
    <p v-if="state.cartError" role="alert" class="notice">
      {{ state.cartError }}
      <button
        v-if="!state.cartReady"
        :disabled="!!state.cartPending"
        @click="loadCart"
      >
        Retry sync
      </button>
      <button v-else @click="state.cartError = ''">Dismiss</button>
    </p>
    <p v-if="state.notice" role="status" class="notice">
      {{ state.notice }} <button @click="state.notice = ''">Dismiss</button>
    </p>
    <RouterView :key="$route.fullPath" />
  </main>
  <footer>
    <section>
      <RouterLink class="brand" to="/"
        ><img src="/shopery/46f4f.svg" alt="" />Ecobazar</RouterLink
      >
      <p>Fresh &amp; Healthy Organic Food</p>
    </section>
    <section>
      <h3>My Account</h3>
      <RouterLink
        v-for="(label, url) in {
          '/account': 'My Account',
          '/account/orders': 'Buyurtmalarim',
          '/cart': 'Shopping Cart',
          '/wishlist': 'Wishlist',
        }"
        :key="url"
        :to="url"
        >{{ label }}</RouterLink
      >
    </section>
    <section>
      <h3>Helps</h3>
      <RouterLink
        v-for="s in ['contact', 'faq', 'delivery', 'returns', 'privacy']"
        :key="s"
        :to="'/info/' + s"
        >{{ s }}</RouterLink
      >
    </section>
    <section>
      <h3>Instagram</h3>
      <div class="insta">
        <img
          v-for="file in [
            '3ed28',
            '5d90e',
            'c16b1',
            '48f2f',
            '26ab6',
            'bff98',
            '9c4f6',
            '488cc',
          ]"
          :key="file"
          loading="lazy"
          :src="'/shopery/' + file + '.png'"
          alt=""
        />
      </div>
    </section>
  </footer>
</template>
