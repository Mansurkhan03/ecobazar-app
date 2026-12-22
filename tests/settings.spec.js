import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:5185";
test("store settings recover and live home excludes demo deals", async ({
  page,
}) => {
  let tries = 0;
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/settings") {
      if (!tries++) return r.fulfill({ status: 503, json: {} });
      return r.fulfill({
        json: {
          currency: "EUR",
          storeName: "North Farm",
          storeAddress: "17 Market",
          contactEmail: "help@example.test",
          contactPhone: "123",
        },
      });
    }
    return r.fulfill({
      json: path === "/api/categories" ? [] : { items: [], total: 0 },
    });
  });
  await page.goto(site);
  await page.getByText("Retry settings").click();
  await expect(page).toHaveTitle(/North Farm/);
  await expect(page.locator("footer")).toContainText("help@example.test");
  await expect(page.locator(".utility")).toContainText("17 Market");
  await expect(page.locator(".cart-link")).toContainText("€");
  await expect(page.locator(".offers,.bestdeal,.harvest,.stories")).toHaveCount(
    0,
  );
});
test("changing the ID invalidates delivery even when the company contains a zone name", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  const seen = [];
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/delivery-zones")
      return r.fulfill({
        json: [
          { id: 1, name: "North", code: "N" },
          { id: 2, name: "South", code: "S" },
        ],
      });
    if (path === "/api/settings")
      return r.fulfill({ json: { storeName: "Farm", currency: "USD" } });
    if (path === "/api/checkout/quote") {
      const body = r.request().postDataJSON();
      seen.push(body);
      return r.fulfill({
        json: {
          ...body,
          deliveries: [
            {
              name: body.deliveryZoneId === 1 ? "North only" : "South only",
              id: 3,
            },
          ],
          payments: [],
          items: [],
          subtotal: 0,
          total: 0,
          currency: "USD",
        },
      });
    }
    return r.fulfill({ json: path === "/api/cart" ? { items: [] } : [] });
  });
  await page.goto(site + "/checkout");
  await page.getByLabel("Company name (optional)").fill("North Company");
  await page.getByLabel("Delivery address").fill("North street");
  await page.getByLabel("Delivery zone").selectOption("2");
  await expect(page.getByLabel("Delivery method")).toContainText("South only");
  await page.getByLabel("Delivery zone").selectOption("1");
  await expect(page.getByLabel("Delivery method")).toContainText("North only");
  expect(seen.map((x) => x.deliveryZoneId)).toEqual([2, 1]);
});

test("legacy saved addresses can be assigned a zone without parsing text", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  const saved = { id: 4, address: "South street", deliveryZoneId: null };
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/settings")
      return r.fulfill({ json: { storeName: "Farm", currency: "EUR" } });
    if (path === "/api/delivery-zones")
      return r.fulfill({ json: [{ id: 2, code: "N", name: "North" }] });
    if (path === "/api/me")
      return r.fulfill({ json: { name: "Ada", addresses: [saved] } });
    if (path === "/api/me/addresses/4") {
      Object.assign(saved, r.request().postDataJSON());
      return r.fulfill({ status: 204 });
    }
    return r.fulfill({ json: path === "/api/cart" ? { items: [] } : [] });
  });
  await page.goto(site + "/account");
  await page.getByRole("button", { name: "Edit" }).click();
  const zone = page.getByRole("combobox", { name: "Delivery zone" });
  await expect(zone).toHaveValue("");
  await zone.selectOption("2");
  await page.getByText("Save address").click();
  await expect.poll(() => saved.deliveryZoneId).toBe(2);
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(zone).toHaveValue("2");
});

test("old cart currency is never relabelled or added to the new one", async ({
  page,
}) => {
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/settings")
      return r.fulfill({ json: { storeName: "Farm", currency: "EUR" } });
    const items = ["USD", "EUR"].map((currency, id) => ({
      quantity: 1,
      product: {
        id,
        price: 300,
        stock: 1,
        currency,
        name: currency,
        images: [],
      },
    }));
    return r.fulfill({ json: path === "/api/cart" ? { items } : [] });
  });
  await page.goto(site + "/cart");
  await expect(page.getByRole("alert")).toContainText("different currency");
  await expect(page.getByText("Proceed to Checkout")).toHaveCount(0);
  await expect(page.locator(".cart-link")).not.toContainText("6.00");
});
