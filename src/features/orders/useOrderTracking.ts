import { requestError } from "../../shared/requestError";
import type { OrderDetail } from "./order.types";
import { ref, watch } from "vue";
import { getOrder } from "./api";
import { nextCheck, retryDelay } from "./trackingPolicy";

export function useOrderTracking(source: () => string | number) {
  const data = ref<OrderDetail>(),
    busy = ref(false),
    error = ref(""),
    retrying = ref(false);
  let refresh: () => Promise<void>;
  watch(
    source,
    (id, _, onCleanup) => {
      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined,
        failures = 0,
        queued = false;
      data.value = undefined;
      busy.value = false;
      onCleanup(() => {
        controller.abort();
        clearTimeout(timer);
      });
      async function load() {
        if (controller.signal.aborted) return;
        if (busy.value) {
          queued = true;
          return;
        }
        clearTimeout(timer);
        busy.value = true;
        error.value = "";
        retrying.value = false;
        let delay: number | null = null;
        try {
          const signal = AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(15000),
          ]);
          const order = await getOrder(id, signal);
          if (controller.signal.aborted) return;
          if (!Array.isArray(order?.items))
            throw Error("Incomplete order response.");
          data.value = order;
          failures = 0;
          delay = nextCheck(order);
        } catch (cause) {
          const e = requestError(cause);
          if (controller.signal.aborted) return;
          delay = retryDelay(e, failures++);
          retrying.value = delay !== null;
          if ([401, 403, 404].includes(e.status ?? 0)) data.value = undefined;
          error.value = e.message;
        } finally {
          if (!controller.signal.aborted) {
            busy.value = false;
            if (queued && !error.value) delay = 0;
            queued = false;
            if (delay !== null) timer = setTimeout(load, delay);
          }
        }
      }
      refresh = load;
      load();
    },
    { immediate: true },
  );
  return { data, busy, error, retrying, refresh: () => refresh() };
}
