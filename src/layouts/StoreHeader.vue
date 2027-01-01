<script setup>
import CartDrawer from "../features/cart/CartDrawer.vue";
import LanguagePicker from "../shared/i18n/LanguagePicker.vue";
import { store } from "../features/settings/useStoreSettings";
import { ref, watch, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { state } from "../api";

const route = useRoute();
const search = ref(""),
  router = useRouter();
let searchTimer;
function submitSearch() {
  clearTimeout(searchTimer);
  const current = route.name === "shop" ? route.query : {};
  router.push({
    name: "shop",
    query: { ...current, q: search.value.trim() || undefined, page: 1 },
  });
}
function scheduleSearch(event) {
  clearTimeout(searchTimer);
  if (route.name === "shop" && !event.isComposing)
    searchTimer = setTimeout(submitSearch, 320);
}
onBeforeUnmount(() => clearTimeout(searchTimer));
watch(
  () => route.fullPath,
  () => {
    clearTimeout(searchTimer);
    const q = route.query.q;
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
    <form class="search" @submit.prevent="submitSearch">
      <input
        v-model="search"
        @input="scheduleSearch"
        :aria-label="$tr('Search products')"
        :placeholder="$tr('Search')"
      /><button>{{ $tr("Search") }}</button>
    </form>
    <nav>
      <RouterLink :aria-label="$tr('♡ Wishlist')" to="/wishlist"
        ><img src="/shopery/f025d.svg" alt="" /></RouterLink
      ><CartDrawer />
    </nav>
  </header>
  <nav class="market-nav">
    <RouterLink to="/shop">{{
      $tr("☰ All Categories")
    }}</RouterLink><RouterLink to="/">{{ $tr("Home") }}</RouterLink
    ><RouterLink to="/shop">{{ $tr("Shop") }}</RouterLink
    ><RouterLink to="/info/faq">{{ $tr("FAQs") }}</RouterLink
    ><RouterLink to="/info/contact">{{ $tr("Contact Us") }}</RouterLink>
    <a
      v-if="store.contactPhone"
      class="shop-phone"
      :href="'tel:' + store.contactPhone"
      >☎ {{ store.contactPhone }}</a
    >
  </nav>
</template>
