import { onMounted, ref } from "vue";
import { api } from "../../api";
export function useDeliveryZones() {
  const zones = ref([]),
    loading = ref(false),
    failed = ref(false);
  async function reload() {
    loading.value = true;
    try {
      const data = await api("/delivery-zones");
      if (!Array.isArray(data)) throw Error("Invalid zones");
      zones.value = data;
      failed.value = false;
    } catch {
      failed.value = true;
    } finally {
      loading.value = false;
    }
  }
  onMounted(reload);
  return { zones, loading, failed, reload };
}
