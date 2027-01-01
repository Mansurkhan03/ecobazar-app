<script setup>
import { computed, ref } from "vue";
import RatingStars from "../catalog/RatingStars.vue";
const props = defineProps({ news: Array, reviews: Array });
const first = ref(0);
const visible = computed(() =>
  props.reviews
    .slice(0, 3)
    .map((_, i) => props.reviews[(first.value + i) % props.reviews.length]),
);
function move(step) {
  first.value =
    (first.value + props.reviews.length + step) % props.reviews.length;
}
</script>
<template>
  <section v-if="news.length" class="journal">
    <h2>{{ $tr("Latest News") }}</h2>
    <div class="triptych">
      <article v-for="row in news" :key="row.id">
        <img
          v-if="row.image"
          :src="row.image"
          :srcset="row.media?.sources?.webp"
          sizes="(max-width: 600px) 95vw, 440px"
          loading="lazy"
          alt=""
          referrerpolicy="no-referrer"
        />
        <div>
          <h3>{{ $tr(row.title) }}</h3>
          <details v-if="row.body">
            <summary>{{ $tr("Read more") }}</summary>
            <p>{{ row.body }}</p>
          </details>
          <RouterLink :to="row.target">{{ $tr("Shop now →") }}</RouterLink>
        </div>
      </article>
    </div>
  </section>
  <section v-if="reviews.length" class="voices">
    <div class="heading">
      <h2>{{ $tr("Client Testimonials") }}</h2>
      <div v-if="reviews.length > 1">
        <button :aria-label="$tr('Previous review')" @click="move(-1)">←</button
        ><button :aria-label="$tr('Next review')" @click="move(1)">→</button>
      </div>
    </div>
    <div class="triptych">
      <figure v-for="row in visible" :key="row.id">
        <img src="/shopery/9de3c.svg" width="30" alt="" />
        <blockquote>{{ $tr(row.body) }}</blockquote>
        <figcaption>
          <img
            v-if="row.image"
            :src="row.image"
            :srcset="row.media?.sources?.webp"
            sizes="(max-width: 600px) 95vw, 440px"
            loading="lazy"
            alt=""
            referrerpolicy="no-referrer"
          />{{ row.title }}<RatingStars :rating="row.rating" />
        </figcaption>
      </figure>
    </div>
  </section>
</template>
<style scoped>
details {
  margin-block: 12px;
}
summary {
  cursor: pointer;
}
p {
  white-space: pre-wrap;
}
.triptych:has(> :only-child) {
  grid-template-columns: minmax(0, 1fr);
}
</style>
