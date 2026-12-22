<script setup>
import { api } from "../../api";
import { useRouter, useRoute } from "vue-router";
import AuthForm from "./AuthForm.vue";

const router = useRouter();
const route = useRoute();
async function submit(email, password) {
  await api("/auth/reset", "POST", {
    token:
      new URLSearchParams(route.hash.slice(1)).get("token") ??
      route.query.token,
    password,
  });
  router.push("/login");
}
</script>
<template>
  <AuthForm :submit="submit" />
</template>
