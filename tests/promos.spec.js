import { test, expect } from "@playwright/test";
test("reviews, corrects and removes a coupon before confirming the discounted order", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("access", "test-session"),
  );
  const snapshot = {
    promoCode: "SAVE",
    subtotalBeforeDiscount: 20000,
    discountAmount: 2000,
    deliveryFee: 1000,
    total: 19000,
    currency: "UZS",
  };
  await page.route("**/api/**", async (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname.slice(4);
    if (path === "/cart") return route.fulfill({ json: { items: [] } });
    if (path === "/wishlist") return route.fulfill({ json: [] });
    if (path === "/checkout/quote") {
      const code = req.postDataJSON().promoCode;
      if (code === "OLD")
        return route.fulfill({
          status: 422,
          json: { code: "promo_expired", detail: "Coupon expired" },
        });
      return route.fulfill({
        json: {
          ...snapshot,
          items: [
            {
              variantId: 2,
              title: "Apples",
              unitPrice: 20000,
              quantity: 1,
              lineTotal: 20000,
            },
          ],
          subtotal: 20000,
          shippingFee: 1000,
          ...(!code
            ? { promoCode: null, total: 21000, discountAmount: 0 }
            : {}),
          id: "q",
          deliveries: [{ id: "local", name: "Local" }],
          payments: [{ id: "cash" }],
          delivery: "local",
          payment: "cash",
        },
      });
    }
    if (path === "/orders") {
      expect(req.postDataJSON()).toEqual({
        quoteId: "q",
        expectedTotal: 19000,
        promoCode: "SAVE",
      });
      return route.fulfill({ json: { id: 1 } });
    }
    if (path === "/orders/1")
      return route.fulfill({
        json: { ...snapshot, number: "ECO-1", status: "placed", items: [] },
      });
    return route.abort();
  });
  await page.goto("http://127.0.0.1:5185/checkout");
  await page.getByLabel("Delivery address").fill("Market Street");
  await page.getByText("Check delivery options").click();
  const apply = async (code) => {
    await page.getByLabel("Promo code").fill(code);
    await page.getByText(/Qo‘llash/).click();
  };
  await apply("OLD");
  await expect(page.getByRole("alert")).toHaveText("Coupon expired");
  await expect(page.getByText("Confirm order")).toBeDisabled();
  await apply("SAVE");
  await expect(page.getByText("Discount (SAVE)")).toContainText("20.00");
  await page.getByText(/O‘chirish/).click();
  await expect(page.getByText(/Total .*210.00/)).toBeVisible();
  await apply("SAVE");
  await expect(page.getByText(/Total .*190.00/)).toBeVisible();
  await page.getByText("Confirm order").click();
  await expect(page).toHaveURL(/orders\/1$/);
  await expect(page.getByText("Discount (SAVE)")).toContainText("20.00");
});
