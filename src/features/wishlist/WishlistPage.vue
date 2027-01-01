<script setup>
import "../../commerce.css";
import { computed } from "vue";
import { adjustCart } from "../cart/cart";
import { money } from "../../shared/format/money";
import { useVariants } from "../catalog/useVariants";
import { useWishlist } from "./useWishlist";
import { state } from "../../api";
import VariantPicker from "../catalog/VariantPicker.vue";

const { choices, selected } = useVariants();
const wish = useWishlist();
const shown = computed(() => state.wishlist.map(selected));
</script>
<template>
  <section class="commerce-list">
    <h1>{{ $tr("My Wishlist") }}</h1>
    <div v-if="shown.length" class="list-box">
      <div class="wish-row column-head">
        <span>{{ $tr("Product") }}</span><span>{{ $tr("Price") }}</span
        ><span>{{ $tr("Stock Status") }}</span
        ><span></span>
      </div>
      <article v-for="p in shown" :key="p.id" class="wish-row">
        <RouterLink
          class="item-name"
          :to="{
            path: '/product/' + p.id,
            query: p.variantId ? { variant: p.variantId } : {},
          }"
          ><img loading="lazy" :src="p.images[0]" alt="" />
          <h3>{{ p.name }}</h3></RouterLink
        >
        <div>
          <VariantPicker :product="p" @select="choices[p.id] = $event" /><b>{{
            money(p.price, p.currency)
          }}</b>
        </div>
        <span
          ><em :class="{ sold: !p.stock }">{{
            $tr(p.stock ? "In Stock" : "Out of Stock")
          }}</em></span
        >
        <div class="actions">
          <button :disabled="!p.stock" @click="adjustCart(p, 1)">
            {{ $tr("Add to Cart") }}</button><button
            class="cross"
            :aria-label="$tr('Remove') + ' ' + p.name"
            @click="wish(p)"
          >
            ×
          </button>
        </div>
      </article>
    </div>
    <p v-else>
      {{ $tr("Your wishlist is empty.") }}
      <RouterLink to="/shop">{{ $tr("Browse produce") }}</RouterLink>
    </p>
  </section>
</template>
