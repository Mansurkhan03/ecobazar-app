<script setup>
import { store, loadSettings } from "../features/settings/useStoreSettings";
import { onMounted, provide, shallowRef } from "vue";
import { state } from "../api";
import { sync } from "../sync";
import { loadCart } from "../features/cart/cart";
import StoreHeader from "./StoreHeader.vue";
import StoreFooter from "./StoreFooter.vue";
import Breadcrumb from "./Breadcrumb.vue";

const productBreadcrumb = shallowRef(null);
provide("productBreadcrumb", productBreadcrumb);
onMounted(loadSettings);
onMounted(() =>
  sync().catch((error) => {
    if (error.name !== "AbortError") state.notice = error.message;
  }),
);
</script>
<template>
  <a class="skip" href="#main" @click.prevent="$refs.main.focus()">{{
    $tr("Skip to content")
  }}</a>
  <p v-if="store.error" class="notice">
    {{ $tr("Store settings unavailable.") }}
    <button :disabled="store.loading" @click="loadSettings">
      {{ $tr("Retry settings") }}
    </button>
  </p>
  <StoreHeader /><Breadcrumb :product="productBreadcrumb" />
  <main id="main" ref="main" tabindex="-1">
    <p v-if="state.cartError" role="alert" class="notice">
      {{ $tr(state.cartError) }}
      <button
        v-if="!state.cartReady"
        :disabled="!!state.cartPending"
        @click="loadCart"
      >
        {{ $tr("Retry sync") }}
      </button>
      <button v-else @click="state.cartError = ''">{{ $tr("Dismiss") }}</button>
    </p>
    <p v-if="state.notice" role="status" class="notice">
      {{ $tr(state.notice) }}
      <button @click="state.notice = ''">{{ $tr("Dismiss") }}</button>
    </p>
    <slot />
  </main>
  <StoreFooter />
</template>
