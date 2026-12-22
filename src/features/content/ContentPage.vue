<script setup>
import { store } from "../settings/useStoreSettings";
import { useRoute } from "vue-router";
import { useResource } from "../../shared/composables/useResource";
import { api } from "../../api";
import PagePanel from "../../shared/ui/PagePanel.vue";

const route = useRoute();
const { data, busy, error } = useResource(
  () => route.params.slug,
  (slug) => api("/content/" + encodeURIComponent(slug)),
);
</script>
<template>
  <PagePanel :busy="busy" :error="error"
    ><h1>{{ data?.title || route.params.slug }}</h1>
    <address v-if="route.params.slug === 'contact'">
      <p>{{ store.storeName }}</p>
      <p v-if="store.storeAddress">{{ store.storeAddress }}</p>
      <p v-if="store.contactEmail">
        <a :href="'mailto:' + store.contactEmail">{{ store.contactEmail }}</a>
      </p>
      <p v-if="store.contactPhone">
        <a :href="'tel:' + store.contactPhone">{{ store.contactPhone }}</a>
      </p>
    </address>
    <p class="copy">{{ data?.body }}</p></PagePanel
  >
</template>
