<script setup lang="ts">
import { useAction } from "../../shared/composables/useAction";
import { ref } from "vue";
import { useRoute } from "vue-router";
import PagePanel from "../../shared/ui/PagePanel.vue";

const { busy, error, fields, run } = useAction();
const route = useRoute();
const props = defineProps<{
  submit: (email: string, password: string) => Promise<void | string>;
}>();
const email = ref(""),
  password = ref(""),
  message = ref("");
function authenticate() {
  return run(async () => {
    message.value = (await props.submit(email.value, password.value)) ?? "";
  });
}
</script>
<template>
  <PagePanel :busy="busy" :error="error" :fields="fields" :message="message"
    ><h1>{{ route.meta.title }}</h1>
    <form @submit.prevent="authenticate">
      <label v-if="route.name !== 'reset'"
        >Email<input type="email" required v-model="email" /><span>{{
          fields.email
        }}</span></label
      ><label v-if="route.name !== 'recover'"
        >Password<input type="password" required v-model="password" /><span>{{
          fields.password
        }}</span></label
      ><button :disabled="busy">{{ route.meta.title }}</button>
    </form>
    <nav>
      <RouterLink
        :key="url"
        v-for="(label, url) in {
          '/register': 'Create account',
          '/recover': 'Forgot password?',
          '/login': 'Sign in',
        }"
        v-show="url !== route.path"
        :to="url"
        >{{ label }}</RouterLink
      >
    </nav></PagePanel
  >
</template>
