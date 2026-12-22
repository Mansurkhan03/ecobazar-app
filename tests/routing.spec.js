import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:5185";

test("trailing slash and mixed case resolve to named pages", async ({
  page,
}) => {
  await page.goto("/cart/");
  await expect(
    page.getByRole("heading", { name: "My Shopping Cart" }),
  ).toBeVisible();
  await page.goto("/LOGIN");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.goto(site + "/checkout/");
  await expect(page).toHaveURL(site + "/login?next=/checkout");
});

test("signed-in deep links retain query and order history", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  await page.route("**/api/**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/orders")
      return route.fulfill({
        json: {
          items: [
            {
              id: 1,
              number: "EC-1",
              items: [],
              itemsCount: 1,
              createdAt: "2026-12-16T12:00:00Z",
              currency: "UZS",
              total: 500,
              status: "placed",
            },
          ],
          total: 11,
          page: Number(url.searchParams.get("page")),
          limit: 10,
        },
      });
    return route.fulfill({
      json: url.pathname === "/api/wishlist" ? [] : { items: [] },
    });
  });
  await page.goto(site + "/account/orders/?page=2");
  await expect(page.locator(".pages")).toContainText("2 / 2");
  await page.getByRole("link", { name: /Previous/ }).click();
  await expect(page.locator(".pages")).toContainText("1 / 2");
  await page.goBack();
  await expect(page.locator(".pages")).toContainText("2 / 2");
  await page.goto(site + "/checkout/");
  const address = page.getByLabel("Delivery address");
  await address.fill("Market Street");
  await page.goto(site + "/checkout#delivery");
  await expect(address).toHaveValue("Market Street");
});

test("a late response cannot replace the current content page", async ({
  page,
}) => {
  let release;
  const blocked = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/api/content/faq", async (route) => {
    await blocked;
    await route.fulfill({ json: { title: "Old FAQ" } });
  });
  await page.route("**/api/content/contact", (route) =>
    route.fulfill({ json: { title: "Contact details" } }),
  );
  const request = page.waitForRequest("**/api/content/faq");
  await page.goto(site + "/info/faq");
  await request;
  await page.locator(".market-nav").getByText("Contact Us").click();
  await expect(page.locator("h1")).toHaveText("Contact details");
  const response = page.waitForResponse("**/api/content/faq");
  release();
  await (await response).finished();
  await expect(page.locator("h1")).toHaveText("Contact details");
});

test("catalog filters follow browser history and content changes with slug", async ({
  page,
}) => {
  await page.goto("/shop/");
  await page.getByRole("radio", { name: "Fruit", exact: true }).check();
  await expect(page.locator(".grid .card")).toHaveCount(2);
  await page.goBack();
  await expect(page.locator(".grid .card")).toHaveCount(8);
  await page.goForward();
  await expect(page.locator(".grid .card")).toHaveCount(2);
  await page.route("**/api/content/*", (route) =>
    route.fulfill({
      json: {
        title:
          new URL(route.request().url()).pathname.split("/").pop() + " page",
      },
    }),
  );
  await page.goto(site + "/info/faq");
  await expect(page.locator("h1")).toHaveText("faq page");
  await page.locator(".market-nav").getByText("Contact Us").click();
  await expect(page.locator("h1")).toHaveText("contact page");
});
