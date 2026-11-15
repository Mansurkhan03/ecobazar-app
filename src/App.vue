<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { state, sync } from "./api";
const search = ref(""),
  router = useRouter();
onMounted(() => sync().catch((e) => (state.notice = e.message)));
</script>
<template>
  <a class="skip" href="#main" @click.prevent="$refs.main.focus()"
    >Skip to content</a
  >
  <header>
    <RouterLink class="brand" to="/">❧ Ecobazar</RouterLink>
    <form
      class="search"
      @submit.prevent="router.push({ path: '/shop', query: { q: search } })"
    >
      <input
        v-model="search"
        aria-label="Search products"
        placeholder="Search fresh produce"
      /><button>Search</button>
    </form>
    <nav>
      <RouterLink to="/wishlist">♡ Wishlist</RouterLink
      ><RouterLink to="/cart"
        >Cart ({{ state.cart.reduce((n, x) => n + x.quantity, 0) }})</RouterLink
      ><RouterLink :to="state.token ? '/account' : '/login'">{{
        state.token ? "Account" : "Sign in"
      }}</RouterLink>
    </nav>
  </header>
  <main id="main" ref="main" tabindex="-1">
    <p v-if="state.notice" role="status" class="notice">
      {{ state.notice }} <button @click="state.notice = ''">Dismiss</button>
    </p>
    <RouterView :key="$route.fullPath" />
  </main>
  <footer>
    <strong>❧ Ecobazar</strong
    ><RouterLink
      v-for="s in ['contact', 'faq', 'delivery', 'returns', 'privacy']"
      :key="s"
      :to="'/info/' + s"
      >{{ s }}</RouterLink
    >
  </footer>
</template>
