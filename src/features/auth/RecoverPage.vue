<script setup lang="ts">
import { api } from "../../api";
import AuthForm from "./AuthForm.vue";

async function submit(email: string) {
  await api("/auth/recover", "POST", { email });
  return "Check your email for recovery instructions.";
}
</script>
<template>
  <AuthForm :submit="submit" />
</template>
