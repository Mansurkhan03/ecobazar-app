import { reactive } from "vue";
import { publicSettings } from "./api";
export const store = reactive({
  storeName: "Ecobazar",
  currency: "",
  error: false,
  loading: false,
});
export async function loadSettings() {
  if (store.loading) return;
  store.loading = true;
  try {
    Object.assign(store, await publicSettings(), { error: false });
  } catch {
    store.error = true;
  } finally {
    store.loading = false;
  }
}
