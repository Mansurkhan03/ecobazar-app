<script setup lang="ts">
import { useAction } from "../../shared/composables/useAction";
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import FormField from "../../shared/ui/FormField.vue";
import UiInput from "../../shared/ui/UiInput.vue";
import UiButton from "../../shared/ui/UiButton.vue";
import PagePanel from "../../shared/ui/PagePanel.vue";

const { busy, error, fields, run } = useAction();
const route = useRoute();
const otherFields = computed(() =>
  Object.fromEntries(
    Object.entries(fields.value).filter(
      ([key]) => !["email", "password"].includes(key),
    ),
  ),
);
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
  <PagePanel
    :fields="otherFields"
    :busy="busy"
    :error="error"
    :message="message"
    ><h1>{{ $tr(route.meta.title) }}</h1>
    <form @submit.prevent="authenticate">
      <FormField
        v-if="route.name !== 'reset'"
        :label="$tr('Email')"
        :error="fields.email"
        v-slot="{ control }"
        ><UiInput v-bind="control" type="email" required v-model="email"
      /></FormField>
      <FormField
        v-if="route.name !== 'recover'"
        :label="$tr('Password')"
        :error="fields.password"
        v-slot="{ control }"
        ><UiInput v-bind="control" type="password" required v-model="password"
      /></FormField>
      <UiButton type="submit" :loading="busy">{{
        $tr(route.meta.title)
      }}</UiButton>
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
        >{{ $tr(label) }}</RouterLink
      >
    </nav></PagePanel
  >
</template>
