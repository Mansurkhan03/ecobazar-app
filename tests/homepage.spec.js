import { test, expect } from "@playwright/test";
test("published homepage entries render live promotions, news and reviews", async ({
  page,
}) => {
  const promo = {
    code: "HARVEST",
    value: 12,
    type: "percentage",
    minimum: 1000,
    cap: 500,
    currency: "USD",
  };
  const items = [
    ...["hero", "side", "season"].map((kind, id) => ({
      kind,
      id,
      promo,
      target: "/shop?inStock=1",
    })),
    { id: 4, kind: "campaign", title: "New selection", target: "/shop" },
    {
      id: 5,
      kind: "news",
      title: "Autumn",
      body: "Season starts today.",
      target: "/shop",
    },
    {
      id: 6,
      kind: "testimonial",
      title: "Customer One",
      body: "Excellent",
      rating: 4,
    },
  ];
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname.slice(5);
    return r.fulfill({
      json:
        {
          settings: { storeName: "Market", currency: "USD" },
          homepage: { items },
          categories: [],
          wishlist: [],
          cart: { items: [] },
          products: { items: [], total: 0 },
        }[path] || {},
    });
  });
  await page.goto("http://127.0.0.1:5185/");
  await expect(page.locator(".promo-label")).toHaveCount(3);
  await expect(page.locator(".pitch")).toContainText("HARVEST");
  await expect(page.locator(".season")).toContainText("12%");
  await expect(page.locator(".campaigns")).toContainText("New selection");
  await page.getByText("Read more").click();
  await expect(page.getByText("Season starts today.")).toBeVisible();
  await expect(page.locator(".voices figure")).toHaveCount(1);
  await expect(page.locator(".voices")).toContainText("Excellent");
  await expect(page.locator(".voices .rating-stars")).toHaveAttribute(
    "aria-label",
    "Rating 4 / 5",
  );
  await page.locator(".pitch .shop-pill").click();
  await expect(page).toHaveURL(/shop.*inStock=1/);
});
