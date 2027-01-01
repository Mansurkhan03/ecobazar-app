import { test, expect } from "@playwright/test";

test("replaces stale pricing in place and requires explicit reconfirmation", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  let quotes = 0;
  const attempts = [];
  const makeQuote = (id, unitPrice) => ({
    id,
    delivery: 1,
    payment: "cash",
    currency: "UZS",
    deliveries: [{ id: 1, name: "Courier" }],
    payments: [{ id: "cash" }],
    items: [
      {
        productId: 1,
        variantId: 3,
        sku: "APPLE-750",
        title: "Apple",
        variantLabel: "750 g",
        quantity: 2,
        unitPrice,
        lineTotal: unitPrice * 2,
      },
    ],
    subtotal: unitPrice * 2,
    discountAmount: 0,
    shippingFee: 4500,
    total: unitPrice * 2 + 4500,
  });
  const revised = makeQuote(12, 49000);
  await page.route("**/api/**", async (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname.slice(4);
    if (path === "/cart")
      return route.fulfill({
        json: {
          items: [
            {
              quantity: 2,
              product: {
                id: 1,
                variantId: 3,
                price: 31000,
                currency: "UZS",
                name: "Cached",
                images: [],
              },
            },
          ],
        },
      });
    if (path === "/wishlist") return route.fulfill({ json: [] });
    if (path === "/checkout/quote") {
      quotes++;
      return route.fulfill({ json: makeQuote(11, 40000) });
    }
    if (path === "/orders") {
      attempts.push({
        body: req.postDataJSON(),
        key: req.headers()["idempotency-key"],
      });
      if (attempts.length === 1)
        return route.fulfill({
          status: 409,
          json: {
            code: "PRICE_CHANGED",
            message: "Price changed",
            quote: revised,
          },
        });
      return route.fulfill({ json: { id: 99 } });
    }
    if (path === "/orders/99")
      return route.fulfill({
        json: {
          id: 99,
          number: "ECO-99",
          currency: "UZS",
          status: "placed",
          paymentStatus: "pending",
          deliveryFee: 4500,
          total: 102500,
          items: [],
        },
      });
    return route.abort();
  });
  await page.goto("http://127.0.0.1:5185/checkout");
  const line = page.locator(".receipt-item"),
    summary = page.locator(".summary-box");
  await expect(page.getByRole("button", { name: "Preview cart (1)" })).toBeVisible();
  await expect(line).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("620.00");
  const address = page.getByLabel("Delivery address");
  await address.fill("Market Street");
  await page.getByLabel("First name").fill("Aziza");
  await page.getByText("Check delivery options").click();
  await expect(line).toContainText("Apple 750 g");
  await expect(line.locator("small")).toContainText("400.00 × 2");
  await expect(line.locator("b")).toContainText("800.00");
  await expect(summary.getByText(/^Total /)).toContainText("845.00");
  const confirm = page.getByRole("button", { name: "Confirm order" });
  await confirm.click();
  const notice = summary.getByRole("alert");
  await expect(notice).toContainText("confirm again");
  await expect(notice).toContainText(/845\.00.*→.*1,025\.00/);
  await expect(address).toHaveValue("Market Street");
  await expect(page.getByLabel("First name")).toHaveValue("Aziza");
  await expect(page.getByLabel(/Cash on delivery/)).toBeChecked();
  await expect(page.getByRole("button", { name: "Preview cart (1)" })).toBeVisible();
  await expect(line.locator("small")).toContainText("490.00 × 2");
  await expect(line.locator("b")).toContainText("980.00");
  await expect(
    summary.locator("p").filter({ hasText: "Subtotal" }),
  ).toContainText("980.00");
  await expect(
    summary.locator("p").filter({ hasText: "Shipping" }),
  ).toContainText("45.00");
  await expect(summary.getByText(/^Total /)).toContainText("1,025.00");
  expect(quotes).toBe(1);
  expect(attempts).toHaveLength(1);
  expect(attempts[0].body).toEqual({ quoteId: 11, expectedTotal: 84500 });
  expect(
    await page.evaluate(() => sessionStorage.getItem("checkoutAttempt")),
  ).toBeNull();
  await confirm.click();
  await expect(page).toHaveURL(/orders[/]99$/);
  expect(attempts).toHaveLength(2);
  expect(attempts[1].body).toEqual({ quoteId: 12, expectedTotal: 102500 });
  expect(attempts[1].key).not.toBe(attempts[0].key);
});
