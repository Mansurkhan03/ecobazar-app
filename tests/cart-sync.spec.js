import { test, expect } from "@playwright/test";

const site = "http://127.0.0.1:5185";
const product = {
  id: 7,
  name: "Orchard apples",
  currency: "UZS",
  images: [],
  reviews: [],
  variants: [
    {
      id: 31,
      label: "500 g",
      sku: "APPLE-500",
      stockQuantity: 10,
      price: 10000,
      unit: "pack",
    },
    {
      id: 32,
      label: "1 kg",
      sku: "APPLE-1KG",
      stockQuantity: 6,
      price: 18000,
      unit: "pack",
    },
  ],
};
function gate() {
  let release;
  const wait = new Promise((resolve) => {
    release = resolve;
  });
  return { wait, release };
}

async function mockCart(page, { buyer = false, initial, firstWrite } = {}) {
  if (buyer)
    await page.addInitScript(() =>
      sessionStorage.setItem("access", "customer"),
    );
  const store = {
    quantities: new Map([[31, 2]]),
    writes: [],
    reads: 0,
    fail: "",
  };
  function snapshot() {
    return {
      items: product.variants
        .filter((v) => store.quantities.get(v.id))
        .map((v) => ({
          variantId: v.id,
          quantity: store.quantities.get(v.id),
          product: {
            ...product,
            variantId: v.id,
            variantLabel: v.label,
            price: v.price,
            stock: v.stockQuantity,
          },
        })),
    };
  }
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.slice(4);
    if (path === "/settings")
      return route.fulfill({ json: { currency: "UZS", storeName: "Farm" } });
    if (path === "/products/7") return route.fulfill({ json: product });
    if (path === "/wishlist") return route.fulfill({ json: [] });
    if (path === "/cart") {
      const json = snapshot();
      store.reads++;
      if (store.offline) return route.abort("failed");
      if (store.reads === 1 && initial) await initial.wait;
      return route.fulfill({ json });
    }
    if (path === "/cart/items/7") {
      expect(req.method()).toBe("PUT");
      expect(req.headers().authorization).toBe(
        buyer ? "Bearer customer" : undefined,
      );
      const body = req.postDataJSON();
      store.writes.push(body);
      if (store.writes.length === 1 && firstWrite) await firstWrite.wait;
      const { quantity, variantId, expectedQuantity } = body;
      if (
        expectedQuantity !== undefined &&
        expectedQuantity !== (store.quantities.get(variantId) || 0)
      )
        return route.fulfill({
          status: 409,
          json: { detail: "Cart changed." },
        });
      if (store.fail === "stock") {
        store.fail = "";
        return route.fulfill({
          status: 422,
          json: { detail: "Insufficient stock." },
        });
      }
      store.quantities.set(variantId, quantity);
      if (store.fail === "dropped") {
        store.fail = "";
        return route.abort("connectionreset");
      }
      return route.fulfill({ json: snapshot() });
    }
    return route.abort();
  });
  return store;
}
const add = (page) =>
  page.getByRole("button", { name: "Add to cart", exact: true });
const basket = (page) => page.getByRole("button", { name: "Preview cart (1)" });
async function expectQuantity(page, quantity) {
  await basket(page).click();
  await expect(page.locator(".drawer-line")).toContainText(quantity + " ×");
  await page.keyboard.press("Escape");
  await expect(page.locator(".cart-drawer")).toBeHidden();
}

test("guest add waits for the initial quantity and survives reload", async ({
  page,
}) => {
  const initial = gate();
  const store = await mockCart(page, { initial });
  await page.goto(site + "/product/7");
  await expect.poll(() => store.reads).toBe(1);
  await add(page).click();
  initial.release();
  await expectQuantity(page, 3);
  expect(store.writes.map((x) => x.quantity)).toEqual([3]);
  expect(store.quantities.get(31)).toBe(3);
  await basket(page).click();
  await page.getByRole("link", { name: "Go to cart" }).click();
  await expect(page).toHaveURL(site + "/cart");
  await page.reload();
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue(
    "3",
  );
});

test("three rapid signed-in adds queue behind the first slow write", async ({
  page,
}) => {
  const firstWrite = gate();
  const store = await mockCart(page, { buyer: true, firstWrite });
  await page.goto(site + "/product/7");
  await expectQuantity(page, 2);
  await add(page).click({ clickCount: 3 });
  await expect.poll(() => store.writes.length).toBe(1);
  firstWrite.release();
  await expectQuantity(page, 5);
  expect(store.writes.map((x) => x.quantity)).toEqual([3, 4, 5]);
  expect(store.writes.map((x) => x.expectedQuantity)).toEqual([2, 3, 4]);
  await page.reload();
  await expectQuantity(page, 5);
});

test("rapid adds still land on the button after a previous update", async ({
  page,
}) => {
  const store = await mockCart(page);
  await page.goto(site + "/product/7");
  await add(page).click();
  await expectQuantity(page, 3);
  await add(page).click({ clickCount: 3 });
  await expect
    .poll(() => store.writes.map((x) => x.quantity))
    .toEqual([3, 4, 5, 6]);
  await expectQuantity(page, 6);
});

test("quantity edits, stepper clicks and removal run in order without touching a sibling pack", async ({
  page,
}) => {
  const firstWrite = gate();
  const store = await mockCart(page, { firstWrite });
  store.quantities.set(32, 1);
  await page.goto(site + "/cart");
  const line = page.locator("article.basket-row").filter({ hasText: "500 g" });
  await expect(basket(page)).toBeVisible();
  const field = line.getByRole("spinbutton");
  await field.fill("5");
  await field.press("Tab");
  await expect.poll(() => store.writes.length).toBe(1);
  await line.getByRole("button", { name: "Increase quantity" }).dblclick();
  await line.getByRole("button", { name: "Decrease quantity" }).click();
  await line.getByRole("button", { name: "Remove" }).click();
  firstWrite.release();
  await expect(line).toHaveCount(0);
  expect(
    store.writes.map((x) => [x.variantId, x.expectedQuantity, x.quantity]),
  ).toEqual([
    [31, 2, 5],
    [31, 5, 6],
    [31, 6, 7],
    [31, 7, 6],
    [31, 6, 0],
  ]);
  await expect(page.locator("article.basket-row")).toContainText("1 kg");
  await expectQuantity(page, 1);
});

test("a competing tab's add is preserved and a stale removal is rejected", async ({
  page,
}) => {
  const store = await mockCart(page);
  await page.goto(site + "/product/7");
  await expectQuantity(page, 2);
  store.quantities.set(31, 4);
  await add(page).click();
  await expectQuantity(page, 5);
  expect(store.writes.map((x) => x.quantity)).toEqual([3, 5]);
  await basket(page).click();
  await page.getByRole("link", { name: "Go to cart" }).click();
  store.quantities.set(31, 6);
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("alert")).toContainText("changed elsewhere");
  await expect(page.getByRole("spinbutton")).toHaveValue("6");
  expect(store.quantities.get(31)).toBe(6);
});

test("a lost confirmation refreshes before the next increment and never repeats the committed add", async ({
  page,
}) => {
  const firstWrite = gate();
  const store = await mockCart(page, { firstWrite });
  store.fail = "dropped";
  await page.goto(site + "/product/7");
  await add(page).dblclick();
  firstWrite.release();
  await expectQuantity(page, 4);
  await expect(page.getByRole("alert")).toContainText("unconfirmed");
  expect(store.writes.map((x) => x.quantity)).toEqual([3, 4]);
  expect(store.reads).toBe(2);
});

test("rejected stock and offline refresh keep the last cart visible and allow recovery", async ({
  page,
}) => {
  const store = await mockCart(page);
  await page.goto(site + "/cart");
  await expectQuantity(page, 2);
  const increase = page.getByRole("button", { name: "Increase quantity" });
  store.fail = "stock";
  await increase.click();
  await expect(page.getByRole("alert")).toContainText("unavailable");
  expect(store.reads).toBe(2);
  store.fail = "dropped";
  store.offline = true;
  await increase.click();
  await expect(page.getByRole("alert")).toContainText("Could not refresh");
  await expect(page.getByRole("spinbutton")).toHaveValue("2");
  store.offline = false;
  await page.getByRole("button", { name: "Retry sync" }).click();
  await expect(page.getByRole("spinbutton")).toHaveValue("3");
  await increase.click();
  await expectQuantity(page, 4);
});

test("an expired session discards its late cart snapshot", async ({ page }) => {
  const initial = gate();
  const store = await mockCart(page, { buyer: true, initial });
  await page.route("**/api/wishlist", (route) =>
    route.fulfill({ status: 401, json: { detail: "Expired session" } }),
  );
  await page.goto(site + "/product/7");
  await expect.poll(() => store.reads).toBe(1);
  await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible();
  initial.release();
  await expect(
    page.getByRole("button", { name: "Preview cart", exact: true }),
  ).toHaveAttribute("aria-busy", "false");
  expect(store.writes).toHaveLength(0);
});

test("a queued removal cannot erase a sibling pack changed by another tab", async ({
  page,
}) => {
  const firstWrite = gate();
  const store = await mockCart(page, { firstWrite });
  store.quantities.set(32, 1);
  await page.goto(site + "/cart");
  const lines = page.locator("article.basket-row");
  await lines
    .filter({ hasText: "500 g" })
    .getByRole("button", { name: "Increase quantity" })
    .click();
  await expect.poll(() => store.writes.length).toBe(1);
  const sibling = lines.filter({ hasText: "1 kg" });
  await sibling.getByRole("button", { name: "Remove" }).click();
  store.quantities.set(32, 4);
  firstWrite.release();
  await expect(page.getByRole("alert")).toContainText("changed elsewhere");
  await expect(sibling.getByRole("spinbutton")).toHaveValue("4");
  expect(store.quantities.get(31)).toBe(3);
  expect(store.quantities.get(32)).toBe(4);
  expect(store.writes).toHaveLength(1);
});
