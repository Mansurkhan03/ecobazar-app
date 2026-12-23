<script setup lang="ts">
import { api } from "../../api";
import { useRouter } from "vue-router";
import AuthForm from "./AuthForm.vue";

const router = useRouter();
async function submit(email: string, password: string) {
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
