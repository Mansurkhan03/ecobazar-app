import { test, expect } from "@playwright/test";

const origin = "http://127.0.0.1:5185";
const product = {
  id: 2,
  name: "Apple",
  currency: "UZS",
  stock: 4,
  price: 12550,
  images: [],
  unit: "kg",
  category: "Fruit",
};
const base = {
  settings: { storeName: "Eco", currency: "UZS" },
  categories: ["Fruit"],
  cart: { items: [] },
  wishlist: [],
};

test("combined filters use minor units, reset paging, survive reload and browser back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/**", (route) => {
    const url = new URL(route.request().url());
    const items = url.searchParams.get("q") === "missing" ? [] : [product];
    return route.fulfill({
      json:
        url.pathname === "/api/products"
          ? { items, total: items.length }
          : base[url.pathname.slice(5)],
    });
  });
  await page.goto(origin + "/shop?category=Fruit&sort=price&page=4");
  await page.getByLabel("Minimum price").fill("125.50");
  await page.getByLabel("Maximum price").fill("110");
  await expect(
    page.getByRole("button", { name: "Apply price" }),
  ).toBeDisabled();
  await page.getByLabel("Maximum price").fill("200");
  await page.getByRole("button", { name: "Apply price" }).click();
  await expect(page).toHaveURL(/minPrice=12550/);
  await page.getByLabel("In stock only").check();
  await expect(page).toHaveURL(/inStock=1/);
  const results = page.url();
  expect(Object.fromEntries(new URL(results).searchParams)).toEqual({
    category: "Fruit",
    sort: "price",
    page: "1",
    minPrice: "12550",
    maxPrice: "20000",
    inStock: "1",
  });
  await page.reload();
  await expect(page.getByLabel("Minimum price")).toHaveValue("125.5");
  await expect(page.getByLabel("In stock only")).toBeChecked();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByLabel("Search products").fill("missing");
  await expect(
    page.getByText("No matching products.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(origin + "/shop");
  await page.goBack();
  await expect(page.getByLabel("Search products")).toHaveValue("missing");
  await page.goBack();
  await expect(page).toHaveURL(results);
  await expect(page.getByLabel("Fruit")).toBeChecked();
});

test("typing debounces requests and cancels stale searches", async ({
  page,
}) => {
  const seen = [];
  let release;
  const waiting = new Promise((done) => {
    release = done;
  });
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname !== "/api/products")
      return route.fulfill({ json: base[url.pathname.slice(5)] });
    const q = url.searchParams.get("q");
    if (q) seen.push(q);
    if (q === "early") await waiting;
    return route.fulfill({
      json: { items: [{ ...product, name: q || "Apple" }], total: 1 },
    });
  });
  await page.goto(origin + "/shop");
  await expect(page.locator(".card h3")).toHaveText("Apple");
  const input = page.getByLabel("Search products");
  const aborted = page.waitForEvent("requestfailed", (req) =>
    req.url().includes("q=early"),
  );
  try {
    await input.fill("early");
    await expect.poll(() => seen).toEqual(["early"]);
    await input.fill("la");
    await input.fill("late");
    await expect(page.locator(".card h3")).toHaveText("late");
    await aborted;
    expect(seen).toEqual(["early", "late"]);
  } finally {
    release();
  }
});

for (const conflict of [false, true])
  test(
    "reorder reviews changed prices, limited and missing packs " +
      (conflict ? "after a conflict" : "before adding once"),
    async ({ page }) => {
      await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
      let writes = 0,
        reads = 0;
      await page.route("**/api/**", (route) => {
        const req = route.request(),
          key = new URL(req.url()).pathname.slice(5);
        if (key === "orders") {
          expect(req.method()).toBe("GET");
          return route.fulfill({
            json: {
              items: [
                {
                  id: 3,
                  number: "E-3",
                  status: "delivered",
                  currency: "UZS",
                  createdAt: "2026-10-10",
                  total: 10000,
                  itemsCount: 3,
                  items: [],
                },
              ],
              page: 1,
              total: 1,
              limit: 10,
            },
          });
        }
        if (key === "orders/3/reorder") {
          if (req.method() === "POST") {
            writes++;
            expect(req.postDataJSON()).toEqual({ revision: "v" + reads });
            if (conflict && writes === 1)
              return route.fulfill({
                status: 409,
                json: { detail: "Changed" },
              });
          } else reads++;
          return route.fulfill({
            json: {
              revision: "v" + reads,
              currency: "UZS",
              items: [
                {
                  name: "Apple",
                  label: "1 kg",
                  quantity: 1,
                  requested: 2,
                  existing: 1,
                  oldPrice: 10000,
                  price: 12550,
                },
                {
                  name: "Pear",
                  label: "",
                  quantity: 0,
                  requested: 1,
                  existing: 0,
                  oldPrice: 9000,
                  price: null,
                },
              ],
            },
          });
        }
        if (key === "cart")
          return route.fulfill({
            json: {
              items: [{ product, quantity: writes > Number(conflict) ? 2 : 1 }],
            },
          });
        return route.fulfill({ json: base[key] });
      });
      await page.goto(origin + "/account/orders");
      await page.getByRole("button", { name: "Order again" }).click();
      const dialog = page.getByRole("dialog");
      for (const text of [
        "Price changed",
        "Limited stock",
        "Unavailable",
        "Already in cart",
      ])
        await expect(dialog).toContainText(text);
      expect(writes).toBe(0);
      const add = dialog.getByRole("button", { name: "Add available items" });
      if (conflict) {
        await add.click();
        await expect(dialog.getByRole("alert")).toContainText(
          "Cart or offers changed",
        );
        await expect(add).toHaveCount(0);
        await dialog.getByRole("button", { name: "Review again" }).click();
      }
      await expect(add).toBeEnabled();
      await add.evaluate((button) => {
        button.click();
        button.click();
      });
      await expect(page).toHaveURL(origin + "/cart");
      await expect(page.getByLabel("Quantity", { exact: true })).toHaveValue(
        "2",
      );
      expect(writes).toBe(conflict ? 2 : 1);
    },
  );
