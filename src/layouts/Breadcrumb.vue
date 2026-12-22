<template>
  <nav
    v-if="$route.name && $route.name !== 'home'"
    class="crumb"
    aria-label="Breadcrumb"
  >
    <RouterLink to="/">Home</RouterLink><span aria-hidden="true">›</span>
    <span>{{ $route.meta.title || $route.params.slug }}</span>
  </nav>
</template>
