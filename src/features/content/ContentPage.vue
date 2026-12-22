<script setup>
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
    <p class="copy">{{ data?.body }}</p></PagePanel
  >
</template>
