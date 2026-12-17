import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:5185";
const apple = {
  id: 7,
  name: "Orchard apples",
  description: "Red & green apples",
  category: "Fresh fruit",
  images: ["/fruit.png"],
  currency: "UZS",
  reviews: [],
  variants: [
    {
      id: 1,
      sku: "APPLE-500G",
      label: "500 g",
      price: 2500000,
      stockQuantity: 1,
    },
    {
      id: 2,
      sku: "APPLE-1KG",
      label: "1 kg",
      price: 4900099,
      stockQuantity: 3,
    },
    {
      id: 3,
      sku: "APPLE-2KG",
      label: "2 kg",
      price: 7100000,
      stockQuantity: 0,
    },
    {
      id: 4,
      sku: "DISABLED",
      label: "Old",
      isActive: false,
      price: 1,
      stockQuantity: 4,
    },
  ],
};
test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const json =
      path === "/api/products/7"
        ? apple
        : path === "/api/products/8"
          ? {
              ...apple,
              id: 8,
              name: "Pears",
              variants: [{ ...apple.variants[2], sku: "PEAR" }],
            }
          : path === "/api/products" || path === "/api/cart"
            ? { items: [], total: 0 }
            : [];
    return route.fulfill({ json });
  });
});
const schema = async (page) =>
  JSON.parse(
    await page.locator('script[type="application/ld+json"]').textContent(),
  );
test("reload a product, switch offers and clear metadata on navigation", async ({
  page,
}) => {
  const url = site + "/product/7";
  expect((await page.goto(url)).status()).toBe(200);
  await expect(page).toHaveTitle("Orchard apples — Ecobazar");
  expect((await page.reload()).status()).toBe(200);
  await expect(page).toHaveURL(url);
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    url,
  );
  await expect(page.locator("meta[name=description]")).toHaveAttribute(
    "content",
    apple.description,
  );
  for (const [key, value] of Object.entries({
    url,
    title: "Orchard apples — Ecobazar",
    description: apple.description,
    type: "product",
    image: site + "/fruit.png",
  })) {
    await expect(
      page.locator('meta[property="og:' + key + '"]'),
    ).toHaveAttribute("content", value);
  }
  const data = await schema(page);
  expect(data).toMatchObject({
    "@context": "https://schema.org",
    "@type": "Product",
    sku: "APPLE-500G",
    name: apple.name,
    category: apple.category,
    image: site + "/fruit.png",
  });
  expect(data.offers).toHaveLength(3);
  expect(data.offers[0]).toEqual({
    "@type": "Offer",
    sku: "APPLE-500G",
    availability: "https://schema.org/InStock",
    url,
    price: "25000.00",
    priceCurrency: "UZS",
  });
  expect(data.offers[1].price).toBe("49000.99");
  expect(data.offers[2].availability).toBe("https://schema.org/OutOfStock");
  await page.getByRole("button", { name: "1 kg", exact: true }).click();
  expect((await schema(page)).sku).toBe("APPLE-1KG");
  await page.getByRole("link", { name: "Shop", exact: true }).first().click();
  await expect(page).toHaveTitle("Shop — Ecobazar");
  await expect(page.locator("#product-schema")).toHaveCount(0);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "website",
  );
  await expect(page.locator("meta[name=description]")).not.toHaveAttribute(
    "content",
    apple.description,
  );
});
test("legacy links and readable aliases share clean single-offer URLs", async ({
  page,
}) => {
  for (const path of ["/#/product/8", "/product/8-pears"]) {
    await page.goto(site + path);
    await expect(page).toHaveURL(site + "/product/8");
    await expect(page).toHaveTitle("Pears — Ecobazar");
    expect((await schema(page)).offers).toMatchObject({
      "@type": "Offer",
      sku: "PEAR",
      availability: "https://schema.org/OutOfStock",
      price: "71000.00",
    });
  }
  await page.goto(site + "/#/shop?category=Fresh%20fruit");
  await expect(page).toHaveTitle("Fresh fruit — Ecobazar");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    site + "/shop?category=Fresh%20fruit",
  );
  await page.goto(site + "/#/checkout");
  await expect(page).toHaveURL(/\/login\?next=\/checkout$/);
});
test("robots rules identify the public sitemap", async ({ request }) => {
  const response = await request.get(site + "/robots.txt");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  const rules = await response.text();
  expect(rules).toContain("Sitemap: " + site + "/sitemap.xml");
  for (const path of ["cart", "checkout", "orders", "account", "admin", "api"])
    expect(rules).toContain("Disallow: /" + path);
});

test("recovery tokens stay in the fragment and out of metadata", async ({
  page,
}) => {
  for (const link of ["/#/reset?token=oldtoken", "/reset#token=newtoken"]) {
    const token = link.split("=")[1];
    await page.goto(site + link);
    await expect(page).toHaveURL(site + "/reset#token=" + token);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      site + "/reset",
    );
    await page.getByLabel("Password").fill("new password");
    const submission = page.waitForRequest((r) =>
      r.url().endsWith("/api/auth/reset"),
    );
    await page.getByRole("button", { name: "Reset password" }).click();
    expect((await submission).postDataJSON().token).toBe(token);
    await expect(page).toHaveURL(site + "/login");
  }
});
