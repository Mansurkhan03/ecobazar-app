<template>
  <nav
    v-if="$route.name && $route.name !== 'home'"
    class="crumb"
    :aria-label="$tr('Breadcrumb')"
  >
    <RouterLink to="/">{{ $tr("Home") }}</RouterLink><span aria-hidden="true"
      >›</span
    >
    <span>{{ $tr($route.meta.title || $route.params.slug) }}</span>
  </nav>
</template>
