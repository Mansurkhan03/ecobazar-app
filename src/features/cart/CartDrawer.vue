<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { state } from "../../api";
import { money } from "../../shared/format/money";
import { cartCurrency } from "./cartCurrency";
import { setQuantity } from "./cart";
const drawer = ref();
const open = ref(false);
const route = useRoute();
const checkout = computed(() => route.name === "checkout");
const count = computed(
  () => new Set(state.cart.map(({ product }) => String(product.id))).size,
);
const subtotal = computed(() =>
  state.cart.reduce((sum, line) => sum + line.quantity * line.product.price, 0),
);
watch(
  () => route.fullPath,
  () => drawer.value?.close(),
);
</script>
<template>
  <button
    class="open-basket"
    type="button"
    :aria-busy="state.cartPending > 0"
    :aria-label="$tr('Preview cart') + (count ? ' (' + $num(count) + ')' : '')"
    aria-haspopup="dialog"
    @click="
      open = true;
      drawer.showModal();
    "
  >
    <span class="basket-icon" aria-hidden="true">
      <img src="/shopery/528ca.svg" alt="" />
      <span class="cart-count" v-if="count">{{ $num(count) }}</span>
    </span>
    <span class="cart-link" aria-live="polite">
      <span
        >{{ $tr("Shopping cart")
        }}<template v-if="count"> ({{ $num(count) }})</template>
        <b v-if="state.cartPending">{{ $tr("Updating…") }}</b>
        <b v-else-if="!checkout && cartCurrency">{{
          money(subtotal, cartCurrency)
        }}</b></span
      >
    </span>
  </button>
  <Teleport to="body">
    <dialog
      @close="open = false"
      class="cart-drawer"
      ref="drawer"
      :aria-label="$tr('Shopping Cart')"
    >
      <div v-if="open" class="drawer-body">
        <div class="drawer-title">
          <h2>
            {{ $tr("Shopping Cart")
            }}<template v-if="count"> ({{ $num(count) }})</template>
          </h2>
          <button :aria-label="$tr('Close')" @click="drawer.close()">×</button>
        </div>
        <p v-if="state.cartError" role="alert">{{ $tr(state.cartError) }}</p>
        <p v-if="state.cartPending || !state.cartReady" role="status">
          {{ $tr("Loading cart…") }}
        </p>
        <p v-else-if="!state.cart.length">{{ $tr("Your cart is empty.") }}</p>
        <div
          class="drawer-line"
          v-for="{ product, quantity } in state.cart"
          :key="product.variantId ?? product.id"
        >
          <img v-if="product.images?.length" :src="product.images[0]" alt="" />
          <div>
            <RouterLink
              :to="{
                path: '/product/' + product.id,
                query: product.variantId ? { variant: product.variantId } : {},
              }"
              @click="drawer.close()"
              >{{ product.name }} {{ product.variantLabel }}</RouterLink
            >
            <div>
              {{ $num(quantity) }}
              <strong v-if="!checkout">
                × {{ money(product.price, product.currency) }}</strong
              >
            </div>
          </div>
          <button
            v-if="!checkout"
            :disabled="!!state.cartPending"
            :aria-label="$tr('Remove') + ' ' + product.name"
            @click="setQuantity(product, 0)"
          >
            ×
          </button>
        </div>
        <div class="drawer-end">
          <template
            v-if="
              !checkout &&
              state.cart.length &&
              cartCurrency &&
              !state.cartPending &&
              state.cartReady
            "
          >
            <p>
              {{ $tr("Subtotal") }}
              <b>{{ money(subtotal, cartCurrency) }}</b>
            </p>
            <RouterLink class="cta" to="/checkout" @click="drawer.close()">{{
              $tr("Proceed to Checkout")
            }}</RouterLink>
          </template>
          <RouterLink class="cta" to="/cart" @click="drawer.close()">{{
            $tr("Go to cart")
          }}</RouterLink>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>
<style scoped>
.open-basket {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  font-weight: 400;
  border-radius: 0;
  background: transparent;
  border-left: 1px solid #ddd;
  padding: 2px 0 2px 16px;
}
.basket-icon {
  position: relative;
  display: flex;
}
.cart-count {
  text-align: center;
  position: absolute;
  right: -6px;
  top: -4px;
  background: #2c742f;
  color: white;
  border: 1px solid white;
  min-width: 19px;
  padding: 0 3px;
  font-size: 11px;
  border-radius: 20px;
}
.cart-drawer {
  margin: 0 0 0 auto;
  border: 0;
  width: min(440px, 100%);
  max-width: 100%;
  max-height: 100dvh;
  height: 100dvh;
  padding: 0;
  color: #1a1a1a;
}
.drawer-body {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: clamp(18px, 4vw, 38px);
  overflow-wrap: anywhere;
}
.drawer-title,
.drawer-line,
.drawer-end p {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.drawer-title h2 {
  font-size: 20px;
  margin: 0;
}
.drawer-line {
  padding: 16px 0;
  border-bottom: 1px solid #eee;
  font-size: 14px;
}
.drawer-line > div {
  flex: 1;
}
.drawer-line > div > div {
  color: #707070;
}
.drawer-line strong {
  color: #1a1a1a;
}
.drawer-line img {
  width: 78px;
  height: 78px;
  object-fit: contain;
}
.cart-drawer button {
  background: white;
  color: #333;
  width: 32px;
  height: 32px;
  padding: 0;
  font-size: 22px;
  flex: none;
}
.drawer-line button {
  border: 1px solid #ddd;
}
.drawer-end {
  margin-top: auto;
  padding-top: 32px;
}
.drawer-end .cta {
  display: block;
  text-align: center;
  margin-top: 12px;
}
.drawer-end .cta:last-child {
  background: #e9f8e9;
  color: #227326;
}
</style>
