import { requestError } from "../requestError";
import { ref } from "vue";

export function useAction() {
  const busy = ref(false),
    error = ref(""),
    fields = ref<Record<string, string>>({});
  async function run(fn: () => Promise<unknown>) {
    if (busy.value) return;
    busy.value = true;
    error.value = "";
    fields.value = {};
    try {
      await fn();
    } catch (cause) {
      const e = requestError(cause);
      error.value = e.message;
      fields.value = Object.fromEntries(
        (e.data && "violations" in e.data ? (e.data.violations ?? []) : []).map(
          (v) => [v.propertyPath, v.message],
        ),
      );
    } finally {
      busy.value = false;
    }
  }
  return { run, busy, error, fields };
}
