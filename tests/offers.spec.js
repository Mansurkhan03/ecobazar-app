import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:5185";
test("home, card, detail and SEO use the available offer in catalog order", async ({
  page,
}) => {
  const product = {
    id: 8,
    name: "Oranges",
    description: "Fresh",
    images: [],
    reviews: [],
    currency: "USD",
    price: 100,
    stock: 0,
    variants: [
      { id: 1, sku: "EMPTY", price: 100, stockQuantity: 0 },
      { id: 2, sku: "OLD", price: 120, stockQuantity: 2, isActive: false },
      { id: 3, sku: "BOX", price: 500, stockQuantity: 2 },
      { id: 4, sku: "BAG", price: 300, stockQuantity: 1 },
    ].map((v) => ({ ...v, label: v.sku, unit: "pack" })),
  };
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    return r.fulfill({
      json:
        path === "/api/products"
          ? { items: [product], total: 1 }
          : path === "/api/homepage"
            ? {
                items: [
                  {
                    id: 1,
                    kind: "featured",
                    productId: 8,
                    title: "Oranges",
                    target: "/product/8",
                  },
                ],
                sections: { featured: [product] },
                curatedCategories: false,
              }
            : path === "/api/products/8"
              ? product
              : path === "/api/cart"
                ? { items: [] }
                : [],
    });
  });
  await page.goto(site);
  await expect(page.locator(".featured b")).toHaveText("$5.00");
  await expect(page.locator("article.card .row b").first()).toHaveText("$5.00");
  await expect(
    page.getByRole("button", { name: "OLD", exact: true }),
  ).toHaveCount(0);
  await page.goto(site + "/product/8");
  await expect(page.getByText("$5.00 / pack")).toBeVisible();
  const schema = JSON.parse(
    await page.locator("#product-schema").textContent(),
  );
  expect(schema.sku).toBe("BOX");
  expect(schema.offers.map((o) => o.sku)).toEqual(["BOX", "BAG", "EMPTY"]);
  expect(schema.offers[2].availability).toMatch(/OutOfStock$/);
  product.variants.forEach((v) => (v.stockQuantity = 0));
  await page.goto(site + "/shop");
  await expect(page.getByRole("button", { name: "+ Add" })).toBeDisabled();
  await expect(page.getByText("Out of stock", { exact: true })).toBeVisible();
});
