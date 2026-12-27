<script setup>
import { demo } from "../shared/api";
import { store } from "../features/settings/useStoreSettings";
</script>
<template>
  <footer>
    <section>
      <RouterLink class="brand" to="/"
        ><img src="/shopery/46f4f.svg" alt="" />{{
          store.storeName
        }}</RouterLink
      >
      <p v-if="store.storeAddress">{{ store.storeAddress }}</p>
      <p v-if="store.contactEmail">
        <a :href="'mailto:' + store.contactEmail">{{ store.contactEmail }}</a>
      </p>
      <p v-if="store.contactPhone">
        <a :href="'tel:' + store.contactPhone">{{ store.contactPhone }}</a>
      </p>
    </section>
    <section>
      <h3>{{ $tr("My Account") }}</h3>
      <RouterLink
        v-for="(label, url) in {
          '/account': 'My Account',
          '/account/orders': 'My orders',
          '/cart': 'Shopping Cart',
          '/wishlist': 'Wishlist',
        }"
        :key="url"
        :to="url"
        >{{ $tr(label) }}</RouterLink
      >
    </section>
    <section>
      <h3>{{ $tr("Helps") }}</h3>
      <RouterLink
        v-for="s in ['contact', 'faq', 'delivery', 'returns', 'privacy']"
        :key="s"
        :to="'/info/' + s"
        >{{ $tr(s) }}</RouterLink
      >
    </section>
    <section v-if="demo">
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
