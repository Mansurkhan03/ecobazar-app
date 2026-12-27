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
    <p role="alert" v-if="error">{{ $tr(error) }}</p>
    <p v-for="(msg, key) in fields" role="alert">
      {{ $tr(key) }} · {{ $tr(msg) }}
    </p>
    <p role="status" v-if="message">{{ $tr(message) }}</p>
    <slot />
    <p v-if="busy" role="status">{{ $tr("Loading…") }}</p>
  </section>
</template>
