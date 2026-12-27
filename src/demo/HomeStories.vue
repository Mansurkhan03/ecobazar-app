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
    <h2>{{ $tr("What our Clients Says") }}</h2>
    <div class="story-grid">
      <figure v-for="[photo, name, quote] in reviews" :key="name">
        <blockquote>
          <img src="/shopery/9de3c.svg" alt="" />{{ quote }}
        </blockquote>
        <img :src="'/shopery/' + photo" alt="" />
        <figcaption>
          {{ name }}<small>{{ $tr("Customer") }}</small>
        </figcaption>
      </figure>
    </div>
    <div class="farm">
      <small>{{ $tr("Organic farm") }}</small>
      <h2>{{ $tr("We’re the Best Organic Farm in the World") }}</h2>
    </div>
  </section>
  <section class="news">
    <h2>{{ $tr("Latest News") }}</h2>
    <div class="story-grid">
      <article v-for="(file, i) in ['a3ddd', 'c527c', 'a505a']" :key="file">
        <img :src="'/shopery/' + file + '.png'" alt="" />
        <h3>
          {{
            $tr(
              [
                "Fresh from the orchard",
                "A guide to seasonal produce",
                "From the farm to your table",
              ][i],
            )
          }}
        </h3>
        <RouterLink to="/shop">{{ $tr("Shop produce →") }}</RouterLink>
      </article>
    </div>
  </section>
</template>

<style>
.stories,
.news {
  text-align: center;
  margin-block: 5vw;
}
.stories {
  padding-top: 4vw;
  background: #edf2ee;
  box-shadow: 0 0 0 100vmax #edf2ee;
  clip-path: inset(0 -100vmax);
}
.stories h2,
.news h2 {
  font-size: clamp(28px, 2.4vw, 40px);
}
.story-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin: 2rem auto;
}
.story-grid figure {
  margin: 0;
}
.story-grid blockquote {
  margin: 0 0 1rem;
  background: white;
  border-radius: 8px;
  padding: 1.7rem;
  color: #406347;
}
.story-grid blockquote img,
.story-grid small {
  display: block;
  margin: 0 auto 0.6rem;
}
.story-grid figure > img {
  width: 56px;
  border-radius: 50%;
}
.farm {
  background:
    linear-gradient(#00260360, #00260360),
    url(/shopery/1d413.png) center/cover;
  color: white;
  border-radius: 12px;
  padding: 9vw 15%;
}
.news article {
  text-align: left;
  padding: 16px;
  border: 1px solid #dae5da;
  border-radius: 8px;
}
.news article img {
  width: 100%;
  border-radius: 5px;
}
.news a {
  color: #168329;
}
@media (max-width: 760px) {
  .story-grid {
    grid-template-columns: 1fr;
  }
  .story-grid blockquote {
    padding: 1rem;
  }
}
</style>
