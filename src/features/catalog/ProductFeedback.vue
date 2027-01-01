<script setup>
import { ref } from "vue";
import { api, state } from "../../api";
import { demo } from "../../shared/api";
import RatingStars from "./RatingStars.vue";
const props = defineProps({ product: Object });
const preview = ref(false);
const limit = ref(4),
  rating = ref(5),
  comment = ref(""),
  busy = ref(false),
  error = ref(""),
  sent = ref(false);
async function review() {
  if (busy.value || !comment.value.trim()) return;
  if (demo) {
    preview.value = true;
    return;
  }
  if (!state.token) return;
  busy.value = true;
  error.value = "";
  sent.value = false;
  try {
    await api(
      "/products/" + encodeURIComponent(props.product.id) + "/reviews",
      "POST",
      { rating: rating.value, comment: comment.value.trim() },
    );
    comment.value = "";
    rating.value = 5;
    sent.value = true;
  } catch (e) {
    error.value =
      e.status === 409
        ? "You already submitted a review for this product. Reviews appear after approval."
        : e.message;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <div class="feedback">
    <div class="review-list">
      <article
        v-for="(review, i) in product.reviews?.slice(0, limit)"
        :key="i"
        class="review"
      >
        <div class="review-head">
          <img
            v-if="demo && review.portrait"
            :src="review.portrait"
            alt=""
            loading="lazy"
          />
          <span v-else class="initial" aria-hidden="true">{{
            review.author?.trim().charAt(0).toUpperCase() || "•"
          }}</span>
          <div>
            <strong>{{ review.author || $tr("Customer") }}</strong><RatingStars
              :rating="review.rating"
            />
          </div>
          <time v-if="review.date" :datetime="review.date">{{
            $date(review.date)
          }}</time>
        </div>
        <p>{{ review.comment }}</p>
      </article>
      <p v-if="!product.reviews?.length">
        {{ $tr("No published reviews yet.") }}
      </p>
      <button
        class="more"
        v-if="product.reviews?.length > limit"
        @click="limit += 4"
      >
        {{ $tr("Load More") }}
      </button>
    </div>
    <form class="review-form" @input="preview = false" @submit.prevent="review">
      <h2>{{ $tr("Your review") }}</h2>
      <label
        >{{ $tr("Rating")
        }}<select v-model="rating" :disabled="busy">
          <option v-for="n in 5" :value="n" :key="n">{{ n }} / 5</option>
        </select></label
      >
      <textarea
        :aria-label="$tr('Your review')"
        required
        maxlength="4000"
        :disabled="busy"
        v-model="comment"
        :placeholder="$tr('Your review')"
        @input="sent = false"
      />
      <div v-if="preview" class="preview" role="status">
        <RatingStars :rating="rating" />
        <p>{{ comment }}</p>
        <small>{{ $tr("Demo preview only. This review was not sent.") }}</small>
      </div>
      <p v-if="sent" role="status">
        {{ $tr("Review submitted for moderation.") }}
      </p>
      <p v-if="error" role="alert">{{ $tr(error) }}</p>
      <RouterLink
        v-if="!state.token && !demo"
        class="cta"
        :to="{ path: '/login', query: { next: $route.fullPath } }"
        >{{ $tr("Sign In") }}</RouterLink
      >
      <button v-else :disabled="busy || !comment.trim()">
        {{ $tr(demo ? "Preview review" : "Submit review") }}
      </button>
    </form>
  </div>
</template>
<style scoped>
.feedback {
  display: grid;
  grid-template-columns: minmax(0, 760fr) minmax(0, 425fr);
  gap: clamp(24px, 6vw, 110px);
  align-items: start;
  overflow-wrap: anywhere;
}
.review {
  padding: 18px 0;
  border-bottom: 1px solid var(--border);
}
.review:first-child {
  padding-top: 6px;
}
.review-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.review-head img,
.initial {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}
.initial {
  display: grid;
  place-items: center;
  color: #26662c;
  background: #e6f6e8;
  font-weight: 600;
}
.review strong {
  display: block;
  color: #1a1a1a;
  font-weight: 500;
}
.review time {
  margin-left: auto;
  color: #737873;
  font-size: 13px;
}
.review p {
  white-space: pre-line;
  margin: 9px 0 0;
}
.more {
  margin-top: 22px;
  background: #e7f7e8;
  color: #227428;
  padding: 10px 28px;
  font-weight: 600;
}
.product .review-form {
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: 10px;
  gap: 14px;
  grid-template-columns: minmax(0, 1fr);
}
.review-form h2 {
  font-size: 19px;
  color: #191919;
  margin: 0;
}
.review-form label {
  display: flex;
  align-items: center;
  gap: 14px;
}
.review-form select {
  padding: 6px 12px;
}
.preview {
  padding: 12px;
  background: #f5faf4;
  border-radius: 8px;
  white-space: pre-line;
}
.review-form textarea {
  min-height: 110px;
  resize: vertical;
}
.review-form :is(button, .cta) {
  justify-self: start;
  font-weight: 500;
}
.review-form [role="alert"] {
  color: #a12c26;
}
@media (max-width: 760px) {
  .feedback {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
