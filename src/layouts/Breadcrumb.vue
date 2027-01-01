<script setup>
import { categoryQuery } from "../features/catalog/categoryQuery";
defineProps({ product: Object });
</script>
<template>
  <nav
    v-if="$route.name && $route.name !== 'home'"
    class="crumb"
    :aria-label="$tr('Breadcrumb')"
  >
    <RouterLink to="/">{{ $tr("Home") }}</RouterLink><span aria-hidden="true"
      >›</span
    >
    <template v-if="$route.name === 'product' && product">
      <RouterLink to="/shop">{{ $tr("Category") }}</RouterLink>
      <template v-if="product.category"
        ><span aria-hidden="true">›</span
        ><RouterLink
          :to="{
            path: '/shop',
            query: categoryQuery(product.categoryId, product.category),
          }"
          >{{ product.category }}</RouterLink
        ></template
      >
      <span aria-hidden="true">›</span
      ><span aria-current="page">{{ product.name }}</span> </template
    ><span v-else>{{ $tr($route.meta.title || $route.params.slug) }}</span>
  </nav>
</template>
