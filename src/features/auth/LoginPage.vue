<script setup lang="ts">
import { api, state } from "../../api";
import { withCart, clearCart } from "../cart/cart";
import { sync } from "../../sync";
import { useRouter, useRoute } from "vue-router";
import AuthForm from "./AuthForm.vue";

const router = useRouter();
const route = useRoute();
async function submit(email: string, password: string) {
  const { token } = await withCart(() =>
    api<{ token: string }>("/auth/login", "POST", {
      email,
      password,
    }),
  );
  clearCart(false);
  state.notice = "";
  state.token = token;
  sessionStorage.setItem("access", token);
  await sync();
  if (state.token !== token) return;
  const next = String(route.query.next || "/account");
  router.replace(
    next.startsWith("/") && !next.startsWith("//") ? next : "/account",
  );
}
</script>
<template>
  <AuthForm :submit="submit" />
</template>
