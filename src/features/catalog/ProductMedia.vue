<template>
  <aside class="media">
    <img
      class="poster"
      src="/shopery/delivery-poster.png"
      alt=""
      loading="lazy"
      width="626"
      height="417"
    />
    <div class="benefits">
      <RouterLink to="/info/delivery"
        ><svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 17V5H15V17H9M15 8H19L22 12V17H20M15 17H16M2 17H5" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="18" cy="17" r="2" /></svg
        >{{ $tr("Delivery") }}</RouterLink
      >
      <RouterLink to="/info/returns"
        ><svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 9H15A6 6 0 0 1 15 21H8M9 3L3 9L9 15" /></svg
        >{{ $tr("Returns") }}</RouterLink
      >
    </div>
  </aside>
</template>
<style scoped>
.poster {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16/9;
  object-fit: cover;
  border-radius: 7px;
}
.benefits,
.benefits a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}
.benefits {
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 22px 12px;
  margin-top: 20px;
  justify-content: space-around;
}
.benefits a {
  color: #222;
  font-weight: 500;
  gap: 10px;
}
.benefits svg {
  width: 29px;
  height: 29px;
  stroke: #00a408;
  stroke-width: 1.5;
  fill: none;
}
</style>
