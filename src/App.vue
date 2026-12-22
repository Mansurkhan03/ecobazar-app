<script setup>
import { state } from "./api";
import StoreLayout from "./layouts/StoreLayout.vue";
</script>
<template>
  <StoreLayout
    ><RouterView v-if="!$route.meta.requiresAuth || state.token"
  /></StoreLayout>
</template>
