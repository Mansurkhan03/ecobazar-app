<script setup>
import { useAction } from "../../shared/composables/useAction";
import { ref, onMounted } from "vue";
import { api, logout } from "../../api";
import PagePanel from "../../shared/ui/PagePanel.vue";

const { busy, error, fields, run } = useAction();
const data = ref(),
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
    { address: address.value },
  );
  address.value = "";
  editing.value = null;
  await loadAccount();
}
onMounted(() => run(loadAccount));
</script>
<template>
  <PagePanel :busy="busy" :error="error" :fields="fields"
    ><h1>Your account</h1>
    <RouterLink class="account-link" to="/account/orders"
      >Buyurtmalarim →</RouterLink
    >
    <template v-if="data"
      ><form
        @submit.prevent="
          run(async () => {
            await api('/me', 'PATCH', { name });
            await loadAccount();
          })
        "
      >
        <label>Name<input required v-model="name" /></label
        ><button :disabled="busy">Save profile</button>
      </form>
      <h2>Addresses</h2>
      <p v-for="a in data.addresses">
        {{ a.address }}
        <button
          @click="
            editing = a.id;
            address = a.address;
          "
        >
          Edit
        </button>
        <button
          @click="
            run(async () => {
              await api('/me/addresses/' + a.id, 'DELETE');
              await loadAccount();
            })
          "
        >
          Remove
        </button>
      </p>
      <form @submit.prevent="run(saveAddress)">
        <label>Address<textarea required v-model="address" /></label
        ><button :disabled="busy">Save address</button>
      </form> </template
    ><button @click="logout">Sign out</button></PagePanel
  >
</template>
