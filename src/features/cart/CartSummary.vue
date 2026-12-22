<script setup>
import { money } from "../../shared/format/money";
import { state } from "../../api";
</script>
<template>
  <aside class="summary-box">
    <h2>Cart Total</h2>
    <p>
      Subtotal
      <b>{{
        money(
          state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
          state.cart[0].product.currency,
        )
      }}</b>
    </p>
    <p>Shipping <span>Calculated at checkout</span></p>
    <RouterLink class="cta" to="/checkout">Proceed to Checkout</RouterLink>
  </aside>
</template>
