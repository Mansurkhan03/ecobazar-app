<script setup lang="ts">
import "../../commerce.css";
import { state } from "../../api";
import CartItem from "./CartItem.vue";
import CartSummary from "./CartSummary.vue";
</script>
<template>
  <section class="commerce-list">
    <h1>My Shopping Cart</h1>
    <div v-if="state.cart.length" class="order-layout">
      <div class="list-box">
        <div class="basket-row column-head">
          <span>Product</span><span>Price</span><span>Quantity</span
          ><span>Subtotal</span><span></span>
        </div>
        <CartItem
          v-for="line in state.cart"
          :key="line.product.variantId ?? line.product.id"
          :line="line"
        />
        <RouterLink class="return" to="/shop">Return to shop</RouterLink>
      </div>
      <CartSummary />
    </div>
    <p v-else-if="state.cartPending" role="status">Loading cart…</p>
    <p v-else-if="state.cartReady">
      Your cart is empty. <RouterLink to="/shop">Browse produce</RouterLink>
    </p>
  </section>
</template>
