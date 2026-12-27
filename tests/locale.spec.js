import { test, expect } from "@playwright/test";

const origin = "http://127.0.0.1:5185";
for (const [lang, catalog, cart, checkout, profile, status] of [
  [
    "en",
    "Shop produce",
    "My Shopping Cart",
    "Billing Information",
    "Your account",
    "shipped",
  ],
  [
    "uz",
    "Mahsulotlar",
    "Savatim",
    "Buyurtma ma’lumotlari",
    "Shaxsiy kabinet",
    "jo‘natildi",
  ],
  ["ru", "Товары", "Моя корзина", "Данные заказа", "Мой профиль", "отправлен"],
]) {
  test("storefront locale " + lang, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
    const product = {
      id: 1,
      name: "Home",
      price: 1234567,
      stock: 10,
      unit: "kg",
      currency: "UZS",
      category: "Fruit",
      images: [],
    };
    const createdAt = "2026-12-16T12:00:00Z";
    const api = {
      settings: { storeName: "Eco", currency: "UZS" },
      products: { items: [product], total: 1 },
      categories: ["Fruit"],
      cart: { items: [{ product, quantity: 1 }] },
      wishlist: [],
      "delivery-zones": [],
      me: { name: "Ali", addresses: [] },
      orders: {
        items: [
          {
            id: 1,
            number: "E1",
            createdAt,
            status: "shipped",
            items: [],
            itemsCount: 1,
            total: product.price,
            currency: "UZS",
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
      },
    };
    let header;
    await page.route("**/api/**", (route) => {
      const key = new URL(route.request().url()).pathname.slice(5);
      if (key === "orders")
        header = route.request().headers()["accept-language"];
      return route.fulfill({ json: api[key] ?? {} });
    });
    await page.goto(origin + "/shop");
    await page.locator("select.language").selectOption(lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator(".shop-list h2")).toHaveText(catalog);
    await expect(page.locator(".card h3")).toHaveText("Home");
    const amount =
      lang === "uz"
        ? "12 345,67 soʻm"
        : new Intl.NumberFormat(lang, {
            style: "currency",
            currency: "UZS",
          }).format(12345.67);
    await expect(page.locator(".card b")).toContainText(amount);
    for (const [path, label] of [
      ["cart", cart],
      ["checkout", checkout],
      ["account", profile],
    ]) {
      await page.goto(origin + "/" + path);
      await expect(page.locator("main h1")).toHaveText(label);
      await expect(page.locator("select.language")).toHaveValue(lang);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
    }
    await page.goto(origin + "/account/orders");
    await expect(page.locator(".badge")).toHaveText(status);
    await expect(page.locator("time")).toHaveText(
      lang === "uz"
        ? /16.*dek.*2026|2026.*16.*dek/
        : new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(
            new Date(createdAt),
          ),
    );
    expect(header).toBe(lang);
  });
}
test("unknown locale falls back and switching preserves typed address", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("ecobazar.locale", "xx");
    sessionStorage.setItem("access", "buyer");
  });
  await page.goto("/checkout");
  await expect(page.locator("select.language")).toHaveValue("en");
  await page.getByLabel("Delivery address").fill("Home");
  await page.locator("select.language").selectOption("uz");
  await expect(page.getByLabel("Yetkazish manzili")).toHaveValue("Home");
  await page.locator("select.language").selectOption("en");
  await expect(page.getByLabel("Delivery address")).toHaveValue("Home");
});
