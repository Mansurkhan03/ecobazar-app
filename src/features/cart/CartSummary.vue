<script setup lang="ts">
import { cartCurrency } from "./cartCurrency";
import { money } from "../../shared/format/money";
import { state } from "../../api";
</script>
<template>
  <aside class="summary-box">
    <h2>{{ $tr("Cart Total") }}</h2>
    <p v-if="!cartCurrency" role="alert">
      {{ $tr("Remove items in a different currency before checkout.") }}
    </p>
    <template v-else
      ><p>
        {{ $tr("Subtotal") }}
        <b>{{
          money(
            state.cart.reduce((n, x) => n + x.quantity * x.product.price, 0),
            cartCurrency,
          )
        }}</b>
      </p>
      <p>
        {{ $tr("Shipping") }} <span>{{ $tr("Calculated at checkout") }}</span>
      </p>
      <RouterLink class="cta" to="/checkout">{{
        $tr("Proceed to Checkout")
      }}</RouterLink>
    </template>
  </aside>
</template>
