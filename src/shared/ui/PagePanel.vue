<script setup>
defineProps({ busy: Boolean, error: String, fields: Object, message: String });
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
