<script setup>
import { ref } from "vue";
const first = ref(0);
const stories = [
  "Fresh from the orchard",
  "A guide to seasonal produce",
  "From the farm to your table",
];
const reviews = [
  [
    "Jenny Wilson",
    "The apples were crisp and the fruit arrived carefully packed.",
  ],
  ["Guy Hawkins", "I found the vegetables I needed for dinner in minutes."],
  [
    "Kathryn Murphy",
    "The cabbage was fresh enough to use in a salad all week.",
  ],
];
</script>
<template>
  <section class="journal">
    <h2>{{ $tr("Latest News") }}</h2>
    <div class="triptych">
      <article v-for="(file, i) in ['citrus', 'breakfast', 'bowl']" :key="file">
        <img :src="'/home/' + file + '.webp'" loading="lazy" alt="" />
        <div>
          <small>{{ $tr("Fresh market") }}</small>
          <h3>{{ $tr(stories[i]) }}</h3>
          <RouterLink
            :to="
              ['/shop?category=Fruit', '/shop', '/shop?category=Vegetables'][i]
            "
            >{{ $tr("Shop produce →") }}</RouterLink
          >
        </div>
      </article>
    </div>
  </section>
  <section class="voices">
    <div class="heading">
      <h2>{{ $tr("Client Testimonials") }}</h2>
      <div>
        <button
          :aria-label="$tr('Previous review')"
          @click="first = (first + 2) % 3"
        >
          ←</button
        ><button
          :aria-label="$tr('Next review')"
          @click="first = (first + 1) % 3"
        >
          →
        </button>
      </div>
    </div>
    <div class="triptych">
      <figure v-for="i in [first, (first + 1) % 3, (first + 2) % 3]" :key="i">
        <img src="/shopery/9de3c.svg" width="30" alt="" />
        <blockquote>{{ $tr(reviews[i][1]) }}</blockquote>
        <figcaption>
          <img
            :src="'/home/customer' + (i + 1) + '.webp'"
            loading="lazy"
            alt=""
          />{{ reviews[i][0] }}<span>★★★★★</span>
        </figcaption>
      </figure>
    </div>
  </section>
</template>
