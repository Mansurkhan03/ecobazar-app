<script setup lang="ts">
import { cartCurrency } from "./cartCurrency";
import { money } from "../../shared/format/money";
import { state } from "../../api";
</script>
<template>
  <aside class="summary-box">
    <h2>Cart Total</h2>
    <p v-if="!cartCurrency" role="alert">
      Remove items in a different currency before checkout.
    </p>
    <template v-else
      ><p>
        Subtotal
        <b>{{
          money(
            state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
            cartCurrency,
          )
        }}</b>
      </p>
      <p>Shipping <span>Calculated at checkout</span></p>
      <RouterLink class="cta" to="/checkout">Proceed to Checkout</RouterLink>
    </template>
  </aside>
</template>
