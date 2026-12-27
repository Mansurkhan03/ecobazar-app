<script setup lang="ts">
import "../../commerce.css";
import { state } from "../../api";
import CartItem from "./CartItem.vue";
import CartSummary from "./CartSummary.vue";
</script>
<template>
  <section class="commerce-list">
    <h1>{{ $tr("My Shopping Cart") }}</h1>
    <div v-if="state.cart.length" class="order-layout">
      <div class="list-box">
        <div class="basket-row column-head">
          <span>{{ $tr("Product") }}</span><span>{{ $tr("Price") }}</span
          ><span>{{ $tr("Quantity") }}</span
          ><span>{{ $tr("Subtotal") }}</span
          ><span></span>
        </div>
        <CartItem
          v-for="line in state.cart"
          :key="line.product.variantId ?? line.product.id"
          :line="line"
        />
        <RouterLink class="return" to="/shop">{{
          $tr("Return to shop")
        }}</RouterLink>
      </div>
      <CartSummary />
    </div>
    <p v-else-if="state.cartPending" role="status">
      {{ $tr("Loading cart…") }}
    </p>
    <p v-else-if="state.cartReady">
      {{ $tr("Your cart is empty.") }}
      <RouterLink to="/shop">{{ $tr("Browse produce") }}</RouterLink>
    </p>
  </section>
</template>
