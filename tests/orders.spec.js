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
  await page.goto("http://127.0.0.1:5185/orders/42");
  await expect
    .poll(() => decodeURIComponent(page.url()))
    .toContain("/login?next=/orders/42");
});

test("track a delivery and return a selected quantity", async ({ page }) => {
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
      expect(req.postDataJSON()).toEqual({
        items: [{ orderItem: 2, quantity: 1, reason: "Too many" }],
      });
      order.returns.push({
        id: 9,
        status: "requested",
        items: [
          { orderItem: 2, name: "Apples", quantity: 1, reason: "Too many" },
        ],
      });
      order.items[0].returnableQuantity = 1;
      return r.fulfill({ status: 201, json: order.returns[0] });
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
