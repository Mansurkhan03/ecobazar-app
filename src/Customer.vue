<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import OrderService from "./OrderService.vue";
import { useRoute, useRouter } from "vue-router";
import {
  api,
  state,
  sync,
  money,
  clearSession,
  clearCart,
  withCart,
} from "./api";
const route = useRoute(),
  router = useRouter(),
  path = route.path,
  busy = ref(false),
  error = ref(""),
  fields = ref({}),
  data = ref(),
  quote = ref(),
  delivery = ref(""),
  payment = ref(""),
  address = ref(""),
  email = ref(""),
  password = ref(""),
  name = ref(""),
  message = ref(""),
  editing = ref(null);
const billing = ref({});
const auth = {
  "/login": "Sign in",
  "/register": "Create account",
  "/recover": "Recover password",
  "/reset": "Reset password",
}[path];
const isHistory = path === "/account/orders";
const stages = ["placed", "packing", "shipped", "delivered"];
const dates = new Intl.DateTimeFormat("uz-UZ", { dateStyle: "medium" });
async function loadHistory() {
  const requested = Number(route.query.page);
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  data.value = await api("/orders?page=" + page + "&limit=10");
}
const privatePage =
  isHistory ||
  path === "/checkout" ||
  path === "/account" ||
  path.startsWith("/orders/");
function signIn() {
  router.replace({ path: "/login", query: { next: route.fullPath } });
}
watch(
  () => state.token,
  (t) => {
    if (privatePage && !t) signIn();
  },
);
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
async function authenticate() {
  if (path === "/recover") {
    await api("/auth/recover", "POST", { email: email.value });
    message.value = "Check your email for recovery instructions.";
    return;
  }
  if (path === "/reset") {
    await api("/auth/reset", "POST", {
      token:
        new URLSearchParams(route.hash.slice(1)).get("token") ??
        route.query.token,
      password: password.value,
    });
    router.push("/login");
    return;
  }
  if (path === "/register") {
    await api("/auth/register", "POST", {
      email: email.value,
      password: password.value,
    });
    router.push("/login");
    return;
  }
  const { token } = await withCart(() =>
    api("/auth/login", "POST", {
      email: email.value,
      password: password.value,
    }),
  );
  clearCart(false);
  state.token = token;
  sessionStorage.setItem("access", token);
  await sync();
  const next = String(route.query.next || "/account");
  router.replace(
    next.startsWith("/") && !next.startsWith("//") ? next : "/account",
  );
}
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
const previousTotal = ref("");
function invalidate() {
  previousTotal.value = "";
  quote.value = null;
  message.value = "";
  sessionStorage.removeItem("checkoutAttempt");
}
const promoInput = ref(""),
  appliedCode = ref(""),
  promoError = ref("");
function rejectPromo(e) {
  if (!e.data?.code?.startsWith("promo_")) return false;
  invalidate();
  promoError.value = e.message;
  appliedCode.value = "";
  return true;
}
async function changePromo(remove = false) {
  invalidate();
  promoError.value = "";
  if (remove) promoInput.value = "";
  appliedCode.value = promoInput.value.trim();
  await price();
}
async function price() {
  try {
    await requestQuote();
  } catch (e) {
    if (!rejectPromo(e)) throw e;
    await requestQuote();
  }
}
async function requestQuote() {
  const next = await withCart(() =>
    api("/checkout/quote", "POST", {
      address: [
        billing.value.first,
        billing.value.last,
        billing.value.company,
        address.value,
        billing.value.region,
        billing.value.country,
        billing.value.zip,
      ]
        .filter(Boolean)
        .join(", "),
      delivery: delivery.value || undefined,
      payment: payment.value || undefined,
      promoCode: appliedCode.value || undefined,
    }),
  );
  previousTotal.value = "";
  displayQuote(next);
}
function displayQuote(next) {
  quote.value = next;
  delivery.value = quote.value.delivery || "";
  payment.value = quote.value.payment || "";
}
function paymentLabel(option) {
  if (option.id === "cash") return "Cash on delivery · Yetkazilganda naqd";
  if (option.id === "payme") return "Payme · Onlayn to‘lov";
  return option.name;
}

function paymentState(order) {
  switch (order.paymentStatus) {
    case "pending":
      return "Pending payment · To‘lov kutilmoqda";
    case "paid":
      return "Paid · To‘langan";
    case "refunded":
      return "Refunded · Qaytarilgan";
    case "cancelled":
      return "Cancelled · Bekor qilingan";
    default:
      return order.paymentStatus;
  }
}

function paymeUrl(order) {
  if (order.payment !== "payme" || order.paymentStatus !== "pending") return "";
  const host = order.paymentTestMode
    ? "https://test.paycom.uz/"
    : "https://checkout.paycom.uz/";
  return order.paymentUrl?.startsWith(host) ? order.paymentUrl : "";
}

async function submit() {
  let attempt = sessionStorage.getItem("checkoutAttempt");
  if (!attempt) {
    attempt = JSON.stringify({
      key: crypto.randomUUID(),
      quoteId: quote.value.id,
      expectedTotal: quote.value.total,
      currency: quote.value.currency,
      promoCode: quote.value.promoCode || undefined,
    });
    sessionStorage.setItem("checkoutAttempt", attempt);
  }
  const pending = JSON.parse(attempt);
  try {
    const order = await withCart(() =>
      api(
        "/orders",
        "POST",
        {
          quoteId: pending.quoteId,
          expectedTotal: pending.expectedTotal,
          promoCode: pending.promoCode,
        },
        { "Idempotency-Key": pending.key },
      ),
    );
    sessionStorage.removeItem("checkoutAttempt");
    clearCart();
    if (paymeUrl(order) && !order.paymentTestMode)
      location.assign(paymeUrl(order));
    else router.push("/orders/" + encodeURIComponent(order.id));
  } catch (e) {
    if (rejectPromo(e)) {
      promoInput.value = pending.promoCode || "";
      if (address.value) await requestQuote();
      return;
    }
    if (e.status !== 409) throw e;
    invalidate();
    if (e.data?.code === "PRICE_CHANGED" && e.data.quote) {
      const revised = e.data.quote;
      displayQuote(revised);
      appliedCode.value = promoInput.value = revised.promoCode || "";
      previousTotal.value = Number.isSafeInteger(pending.expectedTotal)
        ? money(pending.expectedTotal, pending.currency || revised.currency)
        : "";
      if (!previousTotal.value) message.value = e.data.message;
      return;
    }
    appliedCode.value = pending.promoCode || "";
    promoInput.value = appliedCode.value;
    await price();
    message.value =
      e.data?.detail ||
      "Checkout changed. Review the updated items, delivery and total before confirming again.";
  }
}
let timer,
  active = true;
async function loadOrder() {
  clearTimeout(timer);
  data.value = await api("/orders/" + encodeURIComponent(route.params.id));
  if (
    active &&
    (data.value.paymentStatus === "pending" ||
      ["shipped", "delivered"].includes(data.value.status))
  )
    timer = setTimeout(
      () => run(loadOrder),
      data.value.paymentStatus === "pending" ? 5000 : 30000,
    );
}
onUnmounted(() => {
  active = false;
  clearTimeout(timer);
});
onMounted(() =>
  run(async () => {
    if (privatePage && !state.token) return signIn();
    if (path === "/checkout" && sessionStorage.getItem("checkoutAttempt"))
      await submit();
    else if (isHistory) await loadHistory();
    else if (path === "/account") await loadAccount();
    else if (route.params.id) await loadOrder();
    else if (route.params.slug)
      data.value = await api(
        "/content/" + encodeURIComponent(route.params.slug),
      );
  }),
);
const ready = computed(
  () =>
    !promoError.value &&
    !(!quote.value?.promoCode && promoInput.value.trim()) &&
    quote.value?.id &&
    quote.value.items?.length &&
    Number.isSafeInteger(quote.value.total) &&
    delivery.value &&
    payment.value,
);
</script>
<template>
  <section class="panel" :class="{ 'checkout-page': path === '/checkout' }">
    <p role="alert" v-if="error">{{ error }}</p>
    <p v-for="(msg, key) in fields" role="alert">{{ key }} · {{ msg }}</p>
    <p role="status" v-if="message">{{ message }}</p>
    <template v-if="auth"
      ><h1>{{ auth }}</h1>
      <form @submit.prevent="run(authenticate)">
        <label v-if="path !== '/reset'"
          >Email<input type="email" required v-model="email" /><span>{{
            fields.email
          }}</span></label
        ><label v-if="path !== '/recover'"
          >Password<input type="password" required v-model="password" /><span>{{
            fields.password
          }}</span></label
        ><button :disabled="busy">{{ auth }}</button>
      </form>
      <nav>
        <RouterLink
          :key="url"
          v-for="(label, url) in {
            '/register': 'Create account',
            '/recover': 'Forgot password?',
            '/login': 'Sign in',
          }"
          v-show="url !== path"
          :to="url"
          >{{ label }}</RouterLink
        >
      </nav></template
    >
    <template v-else-if="path === '/checkout'"
      ><div class="order-layout">
        <form
          class="billing-form"
          @submit.prevent="run(price)"
          @input="
            invalidate();
            delivery = '';
            payment = '';
          "
        >
          <h1>Billing Information</h1>
          <div class="billing-grid">
            <label
              v-for="[key, label, placeholder] in [
                ['first', 'First name', 'Your first name'],
                ['last', 'Last name', 'Your last name'],
                ['company', 'Company name (optional)', 'Company name'],
              ]"
              :key="key"
              >{{ label
              }}<input
                :disabled="busy"
                v-model="billing[key]"
                :placeholder="placeholder" /></label
            ><label class="wide"
              >Street address<input
                aria-label="Delivery address"
                autocomplete="street-address"
                :disabled="busy"
                required
                v-model="address"
                placeholder="Street address" /></label
            ><label
              v-for="[key, label] in [
                ['country', 'Country / Region'],
                ['region', 'State'],
                ['zip', 'Zip code'],
              ]"
              :key="key"
              >{{ label
              }}<input
                :disabled="busy"
                v-model="billing[key]"
                :placeholder="label"
            /></label>
          </div>
          <button :disabled="busy">Check delivery options</button>
        </form>
        <aside class="summary-box">
          <h2>Order Summary</h2>
          <div v-if="previousTotal && quote" class="price-change" role="alert">
            Ba’zi mahsulotlar narxi o‘zgardi. Iltimos, yangilangan summani
            tekshirib, buyurtmani qayta tasdiqlang.
            <strong
              >{{ previousTotal }} →
              {{ money(quote.total, quote.currency) }}</strong
            >
          </div>
          <div
            class="receipt-item"
            v-for="item in quote?.items"
            :key="item.variantId"
          >
            <img v-if="item.imageUrl" :src="item.imageUrl" alt="" />
            <span
              >{{ item.title }} {{ item.variantLabel }}
              <small
                >{{ money(item.unitPrice, quote.currency) }} ×
                {{ item.quantity }}</small
              ></span
            >
            <b>{{ money(item.lineTotal, quote.currency) }}</b>
          </div>
          <div class="coupon" v-if="quote || promoError">
            <label
              >Promo code<input
                v-model="promoInput"
                maxlength="64"
                :disabled="busy || !!quote?.promoCode"
                @keydown.enter.prevent="
                  promoInput.trim() && !quote?.promoCode && run(changePromo)
                "
            /></label>
            <button
              v-if="!quote?.promoCode"
              :disabled="busy || !promoInput.trim()"
              @click="run(changePromo)"
            >
              Apply · Qo‘llash
            </button>
            <button
              v-if="quote?.promoCode || promoError"
              :disabled="busy"
              @click="run(() => changePromo(true))"
            >
              Remove · O‘chirish
            </button>
            <span v-if="promoError" role="alert">{{ promoError }}</span>
          </div>
          <p v-if="!quote">
            Delivery and payment options appear after checking your address.
          </p>
          <template v-if="quote"
            ><p v-if="!quote.deliveries.length">
              No delivery is available. Change your address or update your cart.
            </p>
            <label
              >Delivery method<select
                v-model="delivery"
                :disabled="busy"
                @change="
                  run(async () => {
                    invalidate();
                    await price();
                  })
                "
              >
                <option value="">Choose delivery</option>
                <option v-for="d in quote.deliveries" :value="d.id">
                  {{ d.name }}
                </option>
              </select></label
            >
            <fieldset class="payment-methods">
              <legend>Payment Method</legend>
              <label v-for="p in quote.payments" :key="p.id"
                ><input
                  type="radio"
                  name="payment"
                  v-model="payment"
                  :value="p.id"
                  :disabled="busy"
                  @change="
                    run(async () => {
                      invalidate();
                      await price();
                    })
                  "
                />{{ paymentLabel(p) }}</label
              >
            </fieldset>
            <p>
              Subtotal <b>{{ money(quote.subtotal, quote.currency) }}</b>
            </p>
            <p v-if="quote.promoCode || quote.discountAmount" class="saving">
              Discount ({{ quote.promoCode }})
              <b>{{ money(-quote.discountAmount, quote.currency) }}</b>
            </p>
            <p v-if="quote.delivery">
              Shipping <b>{{ money(quote.shippingFee, quote.currency) }}</b>
            </p>
            <h2>Total {{ money(quote.total, quote.currency) }}</h2>
            <button :disabled="busy || !ready" @click="run(submit)">
              Confirm order
            </button></template
          >
        </aside>
      </div></template
    >
    <template v-else-if="isHistory">
      <RouterLink class="account-link" to="/account">← My Account</RouterLink>
      <h1>Buyurtmalarim</h1>
      <button v-if="error" @click="run(loadHistory)">Retry</button>
      <template v-if="data">
        <p v-if="!data.total">
          No orders yet.
          <RouterLink class="account-link" to="/shop"
            >Browse products</RouterLink
          >
        </p>
        <article v-for="order in data.items" :key="order.id" class="order-row">
          <div>
            <strong>{{ order.number }}</strong><small
              v-if="order.promoCode"
              class="saving"
              >{{ order.promoCode }} ·
              {{ money(-order.discountAmount, order.currency) }}</small
            ><small v-if="order.payment === 'payme'"
              >Payme · {{ paymentState(order) }}</small
            ><time :datetime="order.createdAt">{{
              dates.format(new Date(order.createdAt))
            }}</time>
            <small
              v-for="(item, index) in order.items"
              :key="index"
              class="order-line"
            >
              {{ item.quantity }} × {{ item.name
              }}<span v-if="item.variantLabel"> · {{ item.variantLabel }}</span>
            </small>
          </div>
          <span class="badge" :class="order.status">{{ order.status }}</span>
          <div>
            <strong>{{ money(order.total, order.currency) }}</strong><small
              >{{ order.itemsCount }}
              {{ order.itemsCount === 1 ? "item" : "items" }}</small
            >
          </div>
          <RouterLink class="account-link" :to="'/orders/' + order.id"
            >Batafsil / Kuzatish</RouterLink
          >
        </article>
        <div class="pages" v-if="data.page > 1 || data.total > data.limit">
          <RouterLink
            v-if="data.page > 1"
            class="account-link"
            :to="{ query: { page: data.items.length ? data.page - 1 : 1 } }"
            >{{ data.items.length ? "← Previous" : "First page" }}</RouterLink
          >
          <span v-if="data.items.length"
            >{{ data.page }} / {{ Math.ceil(data.total / data.limit) }}</span
          >
          <span v-else>No orders on this page.</span>
          <RouterLink
            v-if="data.page * data.limit < data.total"
            class="account-link"
            :to="{ query: { page: data.page + 1 } }"
            >Next →</RouterLink
          >
        </div>
      </template>
    </template>
    <template v-else-if="path === '/account'"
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
      ><button
        @click="
          run(async () => {
            await withCart(() => api('/auth/logout', 'POST'));
            clearSession();
            router.replace('/');
          })
        "
      >
        Sign out
      </button></template
    >
    <template v-else-if="route.params.id"
      ><h1>Order details</h1>
      <div v-if="data" role="status">
        <RouterLink class="account-link" to="/account/orders"
          >← Buyurtmalarim</RouterLink
        >
        <h2>{{ data.number || data.reference }}</h2>
        <ol
          v-if="stages.includes(data.status)"
          class="stages"
          aria-label="Delivery progress"
        >
          <li
            v-for="(stage, i) in stages"
            :key="stage"
            :aria-current="stage === data.status ? 'step' : undefined"
            :class="{ reached: i <= stages.indexOf(data.status) }"
          >
            {{ stage }}
          </li>
        </ol>
        <p v-if="data.status === 'cancelled'">This order was cancelled.</p>
        <section v-if="data.payment === 'payme'" class="payme-status">
          <strong>Payme · {{ paymentState(data) }}</strong>
          <template v-if="data.paymentStatus === 'pending'">
            <p v-if="data.paymentTestMode">Test mode · Payme sinov rejimi</p>
            <a
              v-if="paymeUrl(data)"
              :href="paymeUrl(data)"
              referrerpolicy="no-referrer"
              >Pay now · To‘lash</a
            >
            <p v-else>Payment unavailable. Please contact the store.</p>
            <button v-if="error" @click="run(loadOrder)">
              Refresh payment status
            </button>
          </template>
        </section>
        <p v-else>{{ data.status }} · Payment {{ data.paymentStatus }}</p>
        <p v-for="i in data.items">
          {{ i.quantity }} × {{ i.name }} {{ i.variantLabel }} {{ i.sku }} ·
          {{ money(i.amount, data.currency) }}
        </p>
        <template v-if="data.promoCode">
          <p>
            Subtotal {{ money(data.subtotalBeforeDiscount, data.currency) }}
          </p>
          <p class="saving">
            Discount ({{ data.promoCode }})
            {{ money(-data.discountAmount, data.currency) }}
          </p>
        </template>
        <p>
          {{ data.address }} · Delivery
          {{ money(data.deliveryFee, data.currency) }}
        </p>
        <b>Total {{ money(data.total, data.currency) }}</b>
        <OrderService :order="data" @refresh="run(loadOrder)" /></div
    ></template>
    <template v-else
      ><h1>{{ data?.title || route.params.slug }}</h1>
      <p class="copy">{{ data?.body }}</p></template
    >
    <p v-if="busy" role="status">Loading…</p>
  </section>
</template>

<style scoped>
.payme-status {
  background: #f1faf1;
  padding: 1rem;
  border-radius: 0.75rem;
  margin: 1rem 0;
}
.payme-status a {
  display: block;
  width: fit-content;
  margin-top: 0.75rem;
  background: #20732c;
  color: white;
  padding: 0.65rem 1.2rem;
  border-radius: 2rem;
  font-weight: 600;
}
.order-row .order-line {
  margin-top: 0.3rem;
}
.order-line span {
  color: #245d29;
  font-weight: 500;
}
.order-row small {
  max-width: 13rem;
  overflow-wrap: anywhere;
}
.account-link {
  color: #267329;
  font-weight: 600;
}
.account-link:hover {
  text-decoration: underline;
}
.order-row,
.pages,
.stages {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 1rem 0;
  border-top: 1px solid #e5e5e5;
  font-size: 0.875rem;
}
.order-row time,
.order-row small {
  display: block;
  color: #606660;
}
.badge {
  background: #fff4db;
  color: #885400;
  border-radius: 2rem;
  padding: 0.25rem 0.75rem;
  text-transform: capitalize;
}
.badge.shipped,
.badge.delivered {
  background: #e6f6e7;
  color: #226824;
}
.badge.cancelled {
  background: #ffebeb;
  color: #942a29;
}
.stages {
  list-style: none;
  border: 0;
  gap: 0.35rem;
}
.stages li {
  flex: 1;
  text-align: center;
  border-top: 4px solid #ddd;
  padding-top: 0.5rem;
  color: #666;
  text-transform: capitalize;
}
.stages .reached {
  color: #267329;
  border-color: #00a900;
}
.stages [aria-current] {
  font-weight: 600;
}
@media (max-width: 600px) {
  .order-row {
    display: grid;
    grid-template-columns: 1fr auto;
  }
  .stages {
    font-size: 0.75rem;
  }
}
</style>

<style scoped>
.price-change {
  padding: 12px 14px;
  margin: 12px 0;
  color: #74420c;
  background: #fff6e4;
  border-left: 4px solid #c37614;
  border-radius: 6px;
  font-size: 14px;
}
.price-change strong,
.receipt-item small {
  display: block;
  margin-top: 4px;
}
.receipt-item {
  margin: 12px 0;
  flex-wrap: wrap;
}
.receipt-item span {
  flex: 1 1 120px;
  overflow-wrap: anywhere;
}
.receipt-item small {
  font-size: 13px;
  color: #595959;
}
.summary-box .saving,
.panel .saving {
  color: #137434;
  font-weight: 600;
}
.coupon {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: end;
  margin: 18px 0;
}
.coupon label {
  flex: 1 1 140px;
  min-width: 0;
}
.coupon input {
  width: 100%;
  text-transform: uppercase;
}
.coupon button {
  font-size: 13px;
  padding: 12px 16px;
}
.coupon [role="alert"] {
  width: 100%;
  color: #ae2929;
}
</style>
