<script setup>
const reviews = [
  [
    "d1145.png",
    "Jenny Wilson",
    "Aenean et nisl eget eros consectetur vestibulum vel id erat. Aliquam feugiat massa dui. Sed sagittis diam sit amet ante sodales semper.",
  ],
  [
    "7aebb.png",
    "Guy Hawkins",
    "Proin sed neque nec tellus malesuada ultrices eget a justo. Nullam a nibh faucibus, semper risus ac, ultricies est.",
  ],
  [
    "c788b.png",
    "Kathryn Murphy",
    "Nam sed odio diam. Mauris sagittis sapien sed convallis cursus. Proin mattis ultrices urna ac eleifend.",
  ],
];
</script>
<template>
  <section class="stories">
    <h2>What our Clients Says</h2>
    <div class="story-grid">
      <figure v-for="[photo, name, quote] in reviews" :key="name">
        <blockquote>
          <img src="/shopery/9de3c.svg" alt="" />{{ quote }}
        </blockquote>
        <img :src="'/shopery/' + photo" alt="" />
        <figcaption>{{ name }}<small>Customer</small></figcaption>
      </figure>
    </div>
    <div class="farm">
      <small>Organic farm</small>
      <h2>We’re the Best Organic Farm in the World</h2>
    </div>
  </section>
  <section class="news">
    <h2>Latest News</h2>
    <div class="story-grid">
      <article v-for="(file, i) in ['a3ddd', 'c527c', 'a505a']" :key="file">
        <img :src="'/shopery/' + file + '.png'" alt="" />
        <h3>
          {{
            [
              "Fresh from the orchard",
              "A guide to seasonal produce",
              "From the farm to your table",
            ][i]
          }}
        </h3>
        <RouterLink to="/shop">Shop produce →</RouterLink>
      </article>
    </div>
  </section>
</template>
