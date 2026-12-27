<script setup>
import { computed } from "vue";
import { adjustCart } from "../cart/cart";
import { money } from "../../shared/format/money";
import { useVariants } from "./useVariants";
import { useWishlist } from "../wishlist/useWishlist";
import { state } from "../../api";
import VariantPicker from "./VariantPicker.vue";

const { choices, selected } = useVariants();
const wish = useWishlist();
const props = defineProps({ product: Object, priority: Boolean });
const p = computed(() => selected(props.product));
</script>
<template>
  <article class="card">
    <button
      class="heart"
      :aria-label="$tr('Save or remove') + ' ' + p.name"
      :aria-pressed="state.wishlist.some((x) => x.id === p.id)"
      @click="wish(p)"
    >
      ♡</button
    ><RouterLink
      :to="{
        path: '/product/' + p.id,
        query: p.variantId ? { variant: p.variantId } : {},
      }"
      ><img
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        width="260"
        height="200"
        :src="p.images[0]"
        :alt="p.name"
      /><small>{{ p.category }} · {{ p.unit }}</small>
      <h3>{{ p.name }}</h3></RouterLink
    >
    <VariantPicker :product="p" @select="choices[p.id] = $event" />
    <div class="row">
      <b>{{
        p.stock ? money(p.price, p.currency) : $tr("Out of stock")
      }}</b><button :disabled="!p.stock" @click="adjustCart(p, 1)">
        {{ $tr("+ Add") }}
      </button>
    </div>
  </article>
</template>
