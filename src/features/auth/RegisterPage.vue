<script setup>
import { api } from "../../api";
import { useRouter } from "vue-router";
import AuthForm from "./AuthForm.vue";

const router = useRouter();
async function submit(email, password) {
  await api("/auth/register", "POST", {
    email,
    password,
  });
  router.push("/login");
}
</script>
<template>
  <AuthForm :submit="submit" />
</template>
