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

test("managed homepage respects language, mobile media, curated cards and server rankings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("ecobazar.locale", "uz"));
  const product = (id) => ({
    id,
    name: "Apple " + id,
    stock: 3,
    unit: "kg",
    images: [],
    currency: "USD",
    price: 300,
    category: "Fruit",
  });
  const items = [
    {
      id: 1,
      kind: "slide",
      title: "Harvest",
      target: "/shop",
      image: "/home/farmer.webp",
      mobileMedia: { url: "/home/herbs.webp" },
      translations: { uz: { title: "Hosil", buttonText: "Tanlash" } },
    },
    { id: 2, kind: "slide", title: "Second", target: "/shop" },
    {
      id: 3,
      kind: "category",
      categoryId: 8,
      title: "Only this",
      target: "/shop?categoryId=8",
    },
    {
      id: 4,
      kind: "featured",
      productId: 7,
      target: "/product/7",
      title: "Pick",
    },
    {
      id: 5,
      kind: "gallery",
      image: "/home/greens.webp",
      title: "Greens",
      target: "/shop",
    },
    {
      id: 6,
      kind: "deal",
      title: "Deal",
      productId: 4,
      promo: { code: "SAVE", type: "percentage", value: 15 },
      target: "/product/4",
    },
  ];
  const sections = {
    popular: [product(3), product(1)],
    new: [product(10)],
    rated: [product(5)],
    featured: [product(7)],
    deal: [product(4)],
    affordable: [product(12)],
  };
  await page.route("**/api/**", (r) =>
    r.fulfill({
      json:
        {
          settings: { currency: "USD", storeName: "Market" },
          cart: { items: [] },
          wishlist: [],
          categories: [
            { id: 7, name: "Hidden" },
            { id: 8, name: "Fruit" },
          ],
          homepage: { items, sections, curatedCategories: true },
        }[new URL(r.request().url()).pathname.slice(5)] || {},
    }),
  );
  await page.goto("http://127.0.0.1:5185/");
  await expect(page.locator(".pitch h1")).toHaveText("Hosil");
  await expect(page.locator(".pitch .shop-pill")).toHaveText("Tanlash");
  await expect
    .poll(() => page.locator(".pitch img").evaluate((img) => img.currentSrc))
    .toContain("herbs.webp");
  await page.locator(".slide-controls button").last().click();
  await expect(page.locator(".pitch h1")).toHaveText("Second");
  await expect(page.locator(".category-tiles a")).toHaveCount(1);
  await expect(page.locator(".category-tiles a")).toHaveAttribute(
    "href",
    /categoryId=8/,
  );
  await expect(page.locator(".popular h3")).toHaveText(["Apple 3", "Apple 1"]);
  for (const [group, id] of [
    ["new", 10],
    ["featured", 7],
    ["rated", 5],
    ["deal", 4],
    ["deals-grid", 12],
  ])
    await expect(page.locator("." + group + " h3")).toHaveText("Apple " + id);
  await expect(page.locator(".deal")).toContainText("SAVE");
  await expect(page.locator(".market-gallery img")).toHaveCount(1);
  await expect(page.locator(".mini-promo,.season")).toHaveCount(0);
});
