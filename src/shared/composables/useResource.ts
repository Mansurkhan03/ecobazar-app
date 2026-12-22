import { ref, shallowRef, watch } from "vue";

// Only the latest route may publish its response, including errors.
export function useResource<S, T>(
  source: () => S,
  load: (value: S) => Promise<T>,
) {
  const data = shallowRef<T>(),
    busy = ref(false),
    error = ref("");
  const revision = ref(0);
  watch(
    [source, revision],
    async ([value], old, onCleanup) => {
      let current = true;
      onCleanup(() => {
        current = false;
      });
      busy.value = true;
      error.value = "";
      data.value = undefined;
      try {
        const result = await load(value);
        if (current) data.value = result;
      } catch (e) {
        if (current) error.value = e instanceof Error ? e.message : String(e);
      } finally {
        if (current) busy.value = false;
      }
    },
    { immediate: true },
  );
  return { data, busy, error, reload: () => revision.value++ };
}
