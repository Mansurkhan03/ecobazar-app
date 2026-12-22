<script setup>
import { store, loadSettings } from "../features/settings/useStoreSettings";
import { onMounted } from "vue";
import { state } from "../api";
import { sync } from "../sync";
import { loadCart } from "../features/cart/cart";
import StoreHeader from "./StoreHeader.vue";
import StoreFooter from "./StoreFooter.vue";
import Breadcrumb from "./Breadcrumb.vue";

onMounted(loadSettings);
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
  <p v-if="store.error" class="notice">
    Store settings unavailable.
    <button :disabled="store.loading" @click="loadSettings">
      Retry settings
    </button>
  </p>
  <StoreHeader /><Breadcrumb />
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
    <slot />
  </main>
  <StoreFooter />
</template>
