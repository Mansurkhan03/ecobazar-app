<script setup>
defineProps({
  row: Object,
  fallback: String,
  priority: Boolean,
  sizes: { type: String, default: "(max-width: 600px) 94vw, 440px" },
});
</script>
<template>
  <picture v-if="row?.image || row?.mobileMedia || fallback">
    <source
      v-if="row?.mobileMedia"
      media="(max-width: 600px)"
      :srcset="row.mobileMedia.sources?.webp || row.mobileMedia.url"
      :sizes="sizes"
    />
    <source
      v-if="row?.media?.sources?.avif"
      type="image/avif"
      :srcset="row.media.sources.avif"
      :sizes="sizes"
    />
    <img
      :src="row?.image || fallback || row?.mobileMedia?.url"
      :srcset="row?.media?.sources?.webp"
      :sizes="sizes"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : 'auto'"
      alt=""
      referrerpolicy="no-referrer"
    />
  </picture>
</template>
<style scoped>
picture {
  display: contents;
}
</style>
