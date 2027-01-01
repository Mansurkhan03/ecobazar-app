import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("Shopery homepage at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Fresh & Healthy Organic Food" }),
    ).toBeVisible();
    await expect(page.locator(".category-tiles a")).toHaveCount(2);
    await expect(page.locator(".deals-grid .card")).toHaveCount(7);
    await expect(page.locator(".voices")).toBeVisible();
    const banner = page.locator(".season img");
    await expect(banner).toHaveAttribute("loading", "lazy");
    await expect(banner).toHaveAttribute("src", "/home/fresh.webp");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      fullPage: true,
      path: "/tmp/shopery-" + width + ".png",
    });
    await page.getByRole("button", { name: "Next slide" }).click();
    await expect(page.locator(".pitch h1")).toHaveText("Fresh Cauliflower");
  });
}

for (const locale of ["uz", "ru"]) {
  test("connected homepage in " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript(
      (lang) => localStorage.setItem("ecobazar.locale", lang),
      locale,
    );
    await page.route("**/api/**", (r) => {
      const path = new URL(r.request().url()).pathname.slice(5);
      return r.fulfill({
        json:
          {
            settings: { storeName: "Market", currency: "UZS" },
            products: {
              total: 1,
              items: [
                {
                  id: 9,
                  category: "Mevalar",
                  name: "Olma",
                  price: 12000,
                  currency: "UZS",
                  images: [],
                  stock: 4,
                  unit: "kg",
                },
              ],
            },
            categories: ["Mevalar"],
            cart: { items: [] },
            wishlist: [],
          }[path] || {},
      });
    });
    await page.goto("http://127.0.0.1:5185/");
    await expect(page.locator(".category-tiles")).toContainText("Mevalar");
    await expect(page.locator(".pitch h1")).toHaveText(
      locale === "uz" ? "Yangi mahsulotlar" : "Свежие продукты",
    );
    await expect(page.locator(".market-home")).not.toContainText("75%");
    await expect(page.locator(".voices,.journal")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await page.locator(".category-tiles a").first().click();
    await expect(page).toHaveURL(/shop.*category=Mevalar/);
  });
}

test("category cards use assigned images and stable IDs", async ({ page }) => {
  await page.route("**/api/**", (r) =>
    r.fulfill({
      json:
        {
          categories: [
            {
              id: 7,
              name: "Go'sh mahsulotlari",
              image: { id: 5, url: "/home/meat.webp" },
            },
            { id: 8, name: "Fruit" },
            { id: 9, name: "Hidden", isFeatured: false },
          ],
          settings: { storeName: "Market", currency: "UZS" },
          products: { items: [], total: 0 },
          cart: { items: [] },
          wishlist: [],
        }[new URL(r.request().url()).pathname.slice(5)] || {},
    }),
  );
  await page.goto("http://127.0.0.1:5185/");
  const cards = page.locator(".category-tiles a");
  await expect(cards).toHaveCount(2);
  await expect(cards.first().locator("img")).toHaveAttribute(
    "src",
    "/home/meat.webp",
  );
  await expect(cards.last().locator(".category-placeholder")).toBeVisible();
  await cards.first().click();
  await expect(page).toHaveURL(/shop.*categoryId=7/);
  await expect(page.locator("input[name=category]").nth(1)).toBeChecked();
});
