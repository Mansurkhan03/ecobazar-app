import { ref } from "vue";

export function useAction() {
  const busy = ref(false),
    error = ref(""),
    fields = ref({});
  async function run(fn) {
    if (busy.value) return;
    busy.value = true;
    error.value = "";
    fields.value = {};
    try {
      await fn();
    } catch (e) {
      error.value = e.message;
      fields.value = Object.fromEntries(
        (e.data?.violations || []).map((v) => [v.propertyPath, v.message]),
      );
    } finally {
      busy.value = false;
    }
  }
  return { run, busy, error, fields };
}
