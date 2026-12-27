import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test(
    "responsive catalog, fallback and stable layout at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const product = {
        name: "Apple",
        id: 1,
        price: 1000,
        currency: "UZS",
        stock: 2,
        images: ["/shopery/9424a.png"],
        category: "Fruit",
        unit: "kg",
      };
      const images = {
        webp: "/shopery/9424a.png?small 192w, /shopery/9424a.png?large 384w",
      };
      const items = [
        { ...product, imageSources: [images] },
        { ...product, id: 2, name: "Legacy" },
        {
          ...product,
          id: 3,
          name: "Missing",
          imageSources: [{ avif: "/missing.avif 192w" }],
        },
      ];
      await page.route("**/missing.avif", (r) => r.fulfill({ status: 404 }));
      await page.route("**/api/**", (r) => {
        const key = new URL(r.request().url()).pathname.slice(5);
        return r.fulfill({
          json:
            {
              products: { items, total: 3 },
              settings: { currency: "UZS", storeName: "Eco" },
              cart: { items: [] },
              categories: ["Fruit"],
            }[key] ?? {},
        });
      });
      await page.goto("http://127.0.0.1:5185/shop");
      const cards = page.locator(".card img");
      await expect(cards).toHaveCount(3);
      await expect(cards.first()).toHaveAttribute("fetchpriority", "high");
      await expect(cards.nth(1)).toHaveAttribute("loading", "lazy");
      for (const [i, suffix] of [
        width === 390 ? "?small" : "?large",
        "9424a.png",
        "9424a.png",
      ].entries()) {
        const img = cards.nth(i);
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            img.evaluate((el) => (el.naturalWidth > 0 ? el.currentSrc : "")),
          )
          .toContain(suffix);
      }
    },
  );
}
