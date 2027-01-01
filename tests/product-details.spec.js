import { test, expect } from "@playwright/test";

for (const width of [390, 1920]) {
  test(
    "product facts, gallery and feedback at " + width,
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 920 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/product/6");
      const button = (name) => page.getByRole("button", { name, exact: true });
      await expect(page.locator(".crumb")).toContainText("Chinese cabbage");
      await button("Previous image").click();
      await expect(page.locator(".gallery picture img")).toHaveAttribute(
        "src",
        "/shopery/cabbage-7.jpg",
      );
      await button("Next image").click();
      await button("Additional Information").click();
      await expect(page.locator(".facts")).toContainText("CAB-06");
      await expect(page.locator(".facts")).toContainText("In Stock (20)");
      await expect(page.locator(".related .card")).toHaveCount(4);
      async function checkLayout(tab) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images]
              .filter((img) => img.getClientRects().length)
              .map((img) => {
                img.loading = "eager";
                return img.decode();
              }),
          );
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        const brand = page.locator(".product-links > a");
        expect(
          await brand.evaluate(
            (el) =>
              el.scrollHeight <= el.clientHeight &&
              el.getBoundingClientRect().width >
                el.querySelector("img").width + 40,
          ),
        ).toBe(true);
        await page.screenshot({
          path: info.outputPath(tab + ".png"),
          fullPage: true,
        });
      }
      await checkLayout("facts");
      const poster = page.locator(".media img.poster");
      await expect(poster).toBeVisible();
      await expect(page.locator(".media button, .media video")).toHaveCount(0);
      await poster.click();
      await expect(page.getByRole("dialog")).toBeHidden();
      await button("5 Reviews").click();
      await expect(page.locator(".review")).toHaveCount(4);
      await checkLayout("feedback");
      await button("Load More").click();
      await expect(page.locator(".review")).toHaveCount(5);
      await expect(button("Load More")).toHaveCount(0);
      await page.getByLabel("Your review").fill("Excellent");
      await button("Description").click();
      await button("Reviews").click();
      await expect(page.getByLabel("Your review")).toHaveValue("Excellent");
      await button("Preview review").click();
      await expect(page.locator(".preview")).toContainText("Excellent");
      await expect(page.locator(".review")).toHaveCount(5);
    },
  );
}

test("connected review uses the current product, rating and trimmed comment", async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem("access", "customer"));
  const submitted = [];
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname.slice(5);
    if (path === "products/42/reviews") {
      submitted.push(route.request().postDataJSON());
      if (submitted.length > 1)
        return route.fulfill({
          status: 409,
          json: { detail: "This record already exists." },
        });
      return route.fulfill({ status: 201, json: null });
    }
    const responses = {
      settings: { storeName: "Farm", currency: "USD" },
      cart: { items: [] },
      wishlist: [],
      "products/42": {
        id: 42,
        name: "Apple",
        stock: 7,
        unit: "kg",
        price: 320,
        currency: "USD",
        images: [],
        reviews: [{ author: "Marta", rating: 4, comment: "Nice!" }],
        rating: 4,
      },
    };
    return route.fulfill({ json: responses[path] ?? {} });
  });
  await page.goto("http://127.0.0.1:5185/product/42");
  await page.getByRole("button", { name: "Reviews", exact: true }).click();
  await expect(page.locator(".review")).toContainText("Marta");
  await expect(page.locator(".review time")).toHaveCount(0);
  await page.locator(".review-form select").selectOption("3");
  await page.getByLabel("Your review").fill(" Great ");
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(
    page.getByText("Review submitted for moderation."),
  ).toBeVisible();
  expect(submitted).toEqual([{ rating: 3, comment: "Great" }]);
  await expect(page.locator(".review")).toHaveCount(1);
  await page.getByLabel("Your review").fill("Again");
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.locator(".review-form [role=alert]")).toContainText(
    "You already submitted a review for this product.",
  );
});
