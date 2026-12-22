import { test, expect } from "@playwright/test";

test("customer pages through orders and tracks a shipment", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  const order = {
    id: 1,
    number: "EC-1001",
    status: "shipped",
    total: 47500,
    currency: "UZS",
    itemsCount: 2,
    createdAt: "2026-12-16T12:00:00Z",
  };
  await page.route("**/api/**", (route) => {
    const url = new URL(route.request().url());
    switch (url.pathname) {
      case "/api/cart":
        return route.fulfill({ json: { items: [] } });
      case "/api/wishlist":
        return route.fulfill({ json: [] });
      case "/api/orders": {
        expect(route.request().headers().authorization).toBe("Bearer buyer");
        expect(url.searchParams.get("limit")).toBe("10");
        const current = Number(url.searchParams.get("page"));
        const items =
          current === 1
            ? Array.from({ length: 10 }, (_, i) => ({
                ...order,
                id: 11 - i,
                number: "EC-" + (1011 - i),
              }))
            : [
                {
                  ...order,
                  items: [
                    { name: "Pears", quantity: 1, variantLabel: "500 g" },
                    { name: "Pears", quantity: 1, variantLabel: "1 kg" },
                  ],
                },
              ];
        return route.fulfill({
          json: { items, page: current, limit: 10, total: 11 },
        });
      }
      case "/api/orders/1":
        return route.fulfill({
          json: {
            ...order,
            paymentStatus: "unpaid",
            deliveryFee: 4500,
            items: [{ quantity: 2, name: "Pears", amount: 43000 }],
          },
        });
      default:
        return route.abort();
    }
  });
  await page.goto("http://127.0.0.1:5185/account/orders");
  await expect(
    page.getByRole("heading", { name: "Buyurtmalarim" }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(10);
  await page.getByRole("link", { name: /Next/ }).click();
  const row = page.getByRole("article");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("EC-1001");
  await expect(row).toContainText("2 items");
  await expect(row.locator(".order-line")).toHaveText([
    "1 × Pears · 500 g",
    "1 × Pears · 1 kg",
  ]);
  await expect(row).toContainText("475");
  await row.getByRole("link", { name: "Batafsil / Kuzatish" }).click();
  await expect(page).toHaveURL(/\/orders\/1$/);
  await expect(page.getByRole("heading", { name: "EC-1001" })).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toHaveText("shipped");
  await expect(page.getByText(/Pears/)).toBeVisible();
});

test("email link retains the order destination through sign-in", async ({
  page,
}) => {
  const site = "http://127.0.0.1:5185";
  const chunks = [];
  page.on("request", (request) => {
    if (request.url().includes("OrderDetailPage.vue"))
      chunks.push(request.url());
  });
  await page.route("**/api/**", (route) => {
    const responses = {
      "/api/settings": { storeName: "Ecobazar", currency: "UZS" },
      "/api/auth/login": { token: "buyer" },
      "/api/cart": { items: [] },
      "/api/wishlist": [],
      "/api/orders/42": {
        id: 42,
        number: "EC-42",
        status: "cancelled",
        paymentStatus: "cancelled",
        currency: "UZS",
        total: 500,
        deliveryFee: 0,
        items: [],
      },
    };
    const json = responses[new URL(route.request().url()).pathname];
    return json ? route.fulfill({ json }) : route.abort();
  });
  await page.goto(site + "/orders/42");
  await expect(page).toHaveURL(site + "/login?next=/orders/42");
  expect(chunks).toHaveLength(0);
  await page.getByLabel("Email").fill("buyer@example.test");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(site + "/orders/42");
  await expect(page.getByRole("heading", { name: "EC-42" })).toBeVisible();
});

async function openReturn(page, onSubmit) {
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  const order = {
    id: 5,
    number: "EC-5",
    carrier: "Local courier",
    trackingNumber: "UZ-123",
    trackingUrl: "https://carrier.example/UZ-123",
    status: "delivered",
    paymentStatus: "paid",
    items: [
      {
        id: 2,
        name: "Apples",
        quantity: 2,
        amount: 30000,
        returnableQuantity: 2,
      },
    ],
    deliveryFee: 0,
    total: 30000,
    currency: "UZS",
    returns: [],
    refunds: [],
  };
  await page.route("**/api/**", async (r) => {
    const req = r.request(),
      path = new URL(req.url()).pathname;
    if (path === "/api/orders/5/returns") {
      const key = req.headers()["idempotency-key"];
      expect(key).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      return onSubmit(r, order, key, req.postDataJSON());
    }
    return r.fulfill({
      json:
        path === "/api/orders/5"
          ? order
          : path === "/api/cart"
            ? { items: [] }
            : [],
    });
  });
  await page.goto("http://127.0.0.1:5185/orders/5");
  await expect(
    page.getByRole("link", { name: /Track shipment/ }),
  ).toHaveAttribute("href", order.trackingUrl);
  await page.getByRole("button", { name: /Return request/ }).click();
  await page.getByLabel(/Apples/).check();
  await expect(page.getByLabel("Quantity")).toHaveAttribute("max", "2");
  await page.getByLabel("Reason").fill("Too many");
  return order;
}

function recordReturn(order, body) {
  order.items[0].returnableQuantity = 0;
  const result = {
    id: 9 + order.returns.length,
    status: "requested",
    items: body.items.map((item) => ({ ...item, name: "Apples" })),
  };
  order.returns.push(result);
  return result;
}

test("track a delivery and return a selected quantity", async ({ page }) => {
  const order = await openReturn(page, (route, order, key, body) => {
    expect(body).toEqual({
      items: [{ orderItem: 2, quantity: 1, reason: "Too many" }],
    });
    return route.fulfill({ status: 201, json: recordReturn(order, body) });
  });
  await page.getByRole("button", { name: "Submit return" }).click();
  await expect(page.getByText("Return #9 · requested")).toBeVisible();
  order.refunds.push({
    id: 1,
    status: "completed",
    amount: 15000,
    currency: "UZS",
    reason: "Returned",
  });
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(page.getByText(/Refund · completed/)).toBeVisible();
});

test("double click and retry a dropped return response without duplicating the request", async ({
  page,
}) => {
  let release;
  const committed = new Promise((resolve) => {
    release = resolve;
  });
  const attempts = [];
  const order = await openReturn(page, async (route, order, key, body) => {
    attempts.push({ key, body });
    if (attempts.length === 1) {
      recordReturn(order, body);
      await committed;
      return route.abort("connectionreset");
    }
    expect(attempts[1]).toEqual(attempts[0]);
    return route.fulfill({ status: 200, json: order.returns[0] });
  });
  const submit = page.getByRole("button", { name: "Submit return" });
  await page.getByLabel("Additional notes").fill("Please collect");
  await submit.dblclick();
  await expect(submit).toBeDisabled();
  await expect(page.getByLabel("Additional notes")).toBeDisabled();
  await expect.poll(() => attempts.length).toBe(1);
  release();
  await expect(page.getByRole("alert")).toContainText("confirm your return");
  await expect(page.getByLabel("Additional notes")).toHaveValue(
    "Please collect",
  );
  await page.getByRole("button", { name: "Retry return" }).click();
  await expect(page.getByText("Return #9 · requested")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Return request/ }),
  ).toHaveCount(0);
  expect(attempts).toHaveLength(2);
  expect(order.returns).toHaveLength(1);
});

test("a changed return or a cancelled form gets a new key", async ({
  page,
}) => {
  const keys = [];
  await openReturn(page, (route, order, key) => {
    keys.push(key);
    return route.abort("timedout");
  });
  const submit = async () => {
    await page.getByRole("button", { name: "Submit return" }).click();
    await expect(
      page.getByRole("button", { name: "Retry return" }),
    ).toBeVisible();
  };
  await submit();
  await page.getByLabel("Quantity").fill("2");
  await submit();
  await page.getByLabel("Reason").fill("Bruised");
  await submit();
  await page.getByLabel(/Apples/).uncheck();
  await page.getByLabel(/Apples/).check();
  await submit();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: /Return request/ }).click();
  await page.getByLabel(/Apples/).check();
  await page.getByLabel("Reason").fill("Too many");
  await submit();
  expect(keys).toHaveLength(5);
  expect(new Set(keys).size).toBe(5);
});

test("a conflicting return replaces the stale form with refreshed order status", async ({
  page,
}) => {
  const message = "This item already has an open return.";
  await openReturn(page, (route, order, key, body) => {
    recordReturn(order, body);
    return route.fulfill({ status: 409, json: { detail: message } });
  });
  await page.getByRole("button", { name: "Submit return" }).click();
  await expect(page.getByRole("alert")).toHaveText(message);
  await expect(page.getByText("Return #9 · requested")).toBeVisible();
  await expect(page.getByRole("button", { name: "Submit return" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(
    page.getByRole("button", { name: /Return request/ }),
  ).toHaveCount(0);
});
