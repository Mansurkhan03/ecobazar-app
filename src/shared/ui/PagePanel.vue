<script setup lang="ts">
defineProps<{
  busy?: boolean;
  error?: string;
  fields?: Record<string, string>;
  message?: string;
}>();
</script>
<template>
  <section class="panel">
    <p role="alert" v-if="error">{{ error }}</p>
    <p v-for="(msg, key) in fields" role="alert">{{ key }} · {{ msg }}</p>
    <p role="status" v-if="message">{{ message }}</p>
    <slot />
    <p v-if="busy" role="status">Loading…</p>
  </section>
</template>
