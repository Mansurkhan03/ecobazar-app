<script setup>
import DeliveryZoneSelector from "../checkout/DeliveryZoneSelector.vue";
import { useAction } from "../../shared/composables/useAction";
import { ref, onMounted } from "vue";
import { api, logout } from "../../api";
import PagePanel from "../../shared/ui/PagePanel.vue";

const { busy, error, fields, run } = useAction();
const zone = ref(""),
  data = ref(),
  name = ref(""),
  editing = ref(null),
  address = ref("");
async function loadAccount() {
  data.value = await api("/me");
  name.value = data.value.name;
}
async function saveAddress() {
  await api(
    editing.value
      ? "/me/addresses/" + encodeURIComponent(editing.value)
      : "/me/addresses",
    editing.value ? "PUT" : "POST",
    { address: address.value, deliveryZoneId: zone.value || null },
  );
  address.value = "";
  zone.value = "";
  editing.value = null;
  await loadAccount();
}
onMounted(() => run(loadAccount));
</script>
<template>
  <PagePanel :busy="busy" :error="error" :fields="fields"
    ><h1>{{ $tr("Your account") }}</h1>
    <RouterLink class="account-link" to="/account/orders">{{
      $tr("My orders →")
    }}</RouterLink>
    <template v-if="data"
      ><form
        @submit.prevent="
          run(async () => {
            await api('/me', 'PATCH', { name });
            await loadAccount();
          })
        "
      >
        <label>{{ $tr("Name") }}<input required v-model="name" /></label
        ><button :disabled="busy">{{ $tr("Save profile") }}</button>
      </form>
      <h2>{{ $tr("Addresses") }}</h2>
      <p v-for="a in data.addresses">
        {{ a.address }}
        <button
          @click="
            editing = a.id;
            address = a.address;
            zone = a.deliveryZoneId ?? '';
          "
        >
          {{ $tr("Edit") }}
        </button>
        <button
          @click="
            run(async () => {
              await api('/me/addresses/' + a.id, 'DELETE');
              await loadAccount();
            })
          "
        >
          {{ $tr("Remove") }}
        </button>
      </p>
      <form @submit.prevent="run(saveAddress)">
        <DeliveryZoneSelector v-model="zone" :busy="busy" /><label
          >{{ $tr("Address") }}<textarea required v-model="address" /></label
        ><button :disabled="busy">{{ $tr("Save address") }}</button>
      </form> </template
    ><button @click="logout">{{ $tr("Sign out") }}</button></PagePanel
  >
</template>
