<script setup>
import RatingStars from "./RatingStars.vue";
import ProductImage from "../catalog/ProductImage.vue";
import { computed, ref, defineAsyncComponent } from "vue";
import { adjustCart } from "../cart/cart";
import { money } from "../../shared/format/money";
import { useVariants } from "./useVariants";
import { useWishlist } from "../wishlist/useWishlist";
import { state } from "../../api";
import VariantPicker from "./VariantPicker.vue";

const ProductPurchase = defineAsyncComponent(
  () => import("./ProductPurchase.vue"),
);
const preview = ref();
const show = ref(false);

function quickView() {
  show.value = true;
  preview.value.showModal();
}
const { choices, selected } = useVariants();
const wish = useWishlist();
const props = defineProps({ product: Object, priority: Boolean });
const p = computed(() => selected(props.product));
</script>
<template>
  <article class="card">
    <button
      class="quick-view"
      :aria-label="$tr('Quick view') + ' ' + p.name"
      @click="quickView"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path
          d="M10 3.541C3.75 3.541 1.25 10 1.25 10S3.75 16.458 10 16.458 18.75 10 18.75 10 16.25 3.541 10 3.541Z"
        />
        <circle cx="10" cy="10" r="3.125" />
      </svg>
    </button>
    <button
      class="heart"
      :aria-label="$tr('Save or remove') + ' ' + p.name"
      :aria-pressed="state.wishlist.some((x) => x.id === p.id)"
      @click="wish(p)"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path
          d="M10 17.545C-6.667 8.333 5 -1.667 10 4.657C15 -1.667 26.667 8.333 10 17.545Z"
        />
      </svg></button
    ><RouterLink
      :to="{
        path: '/product/' + p.id,
        query: p.variantId ? { variant: p.variantId } : {},
      }"
      ><ProductImage :product="p" :priority="priority" /><small
        >{{ p.category }} · {{ p.unit }}</small
      >
      <h3>{{ p.name }}</h3></RouterLink
    >
    <slot name="promotion" />
    <VariantPicker :product="p" @select="choices[p.id] = $event" />
    <div class="row">
      <b>{{
        p.stock ? money(p.price, p.currency) : $tr("Out of stock")
      }}</b><button
        class="card-add"
        :aria-label="$tr('+ Add')"
        :title="$tr('+ Add')"
        :disabled="!p.stock"
        @click="adjustCart(p, 1)"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.3"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M6.667 8.333H4.167L2.5 17.5H17.5L15.833 8.333H13.333M6.667 10.833V5.833a3.333 3.333 0 0 1 6.666 0v5M6.667 8.333H13.333"
          />
        </svg>
      </button>
    </div>
    <RatingStars v-if="p.rating != null" :rating="p.rating" />
    <Teleport to="body"
      ><dialog
        ref="preview"
        class="quick-dialog"
        :aria-label="p.name"
        @close="show = false"
      >
        <button
          class="close-preview"
          :aria-label="$tr('Close')"
          @click="preview.close()"
        >
          ×</button
        ><ProductPurchase
          v-if="show"
          quick
          :detail="p"
          @select="choices[p.id] = $event"
          @added="preview.close()"
        /></dialog
    ></Teleport>
  </article>
</template>
