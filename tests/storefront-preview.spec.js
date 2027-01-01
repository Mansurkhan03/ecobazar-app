import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("product preview, drawer and detail at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/shop");
    const preview = page.getByRole("button", {
      name: "Quick view Orchard apples",
    });
    await page.locator(".card").filter({ has: preview }).hover();
    await preview.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Increase quantity" }).click();
    await dialog.getByRole("button", { name: "Add to cart" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator(".cart-count")).toHaveText("1");
    await expect(page.locator(".cart-link")).toContainText("Shopping cart (1)");
    await page.locator(".basket-icon img").click();
    await expect(dialog).toContainText("$29.98");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.locator(".card").filter({ has: preview }).hover();
    await preview.click();
    await dialog.getByRole("link", { name: "View product" }).click();
    await expect(page.locator(".product h1")).toHaveText("Orchard apples");
    await page.getByRole("button", { name: "Additional Information" }).click();
    await expect(page.locator(".facts")).toContainText("Fruit");
    await page.getByRole("button", { name: "Reviews", exact: true }).click();
    await expect(page.getByLabel("Your review")).toBeVisible();
    await expect(page.locator(".related")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.locator(".cart-link b").click();
    await dialog.getByRole("button", { name: "Remove Orchard apples" }).click();
    await expect(dialog).toContainText("Your cart is empty.");
    await expect(dialog.locator("h2")).toHaveText("Shopping Cart");
    await expect(page.locator(".cart-count")).toHaveCount(0);
    await expect(page.locator(".cart-link")).not.toContainText("(0)");
  });
}

test("gallery uses the selected image and filters expand on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/shop");
  const toggle = page.locator(".filter-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(page.getByLabel("Minimum price")).toBeVisible();
  await toggle.click();
  await page.locator(".card").filter({ hasText: "Chinese cabbage" }).hover();
  await page
    .getByRole("button", { name: "Quick view Chinese cabbage" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Image 3" }).click();
  await expect(dialog.locator("picture img")).toHaveAttribute(
    "src",
    "/shopery/cabbage-6.jpg",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("drawer counts distinct products across packs", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "demo-cart",
      JSON.stringify(
        [1, 1, 2].map((id, i) => ({
          product: {
            id,
            variantId: i + 10,
            name: id === 1 ? "Apple" : "Pear",
            currency: "USD",
            price: 100,
          },
          quantity: 3,
        })),
      ),
    ),
  );
  await page.goto("/shop");
  await expect(page.locator(".cart-count")).toHaveText("2");
  await page.getByText("Shopping cart (2)", { exact: false }).first().click();
  await expect(page.locator(".drawer-title h2")).toHaveText(
    "Shopping Cart (2)",
  );
  await expect(page.locator(".drawer-line")).toHaveCount(3);
});

test("card hover reveals actions but only bag hover highlights the bag", async ({
  page,
}) => {
  await page.goto("/shop");
  const card = page.locator(".card").filter({ hasText: "Orchard apples" });
  const heart = card.locator(".heart"),
    eye = card.locator(".quick-view"),
    bag = card.locator(".card-add");
  await expect(heart).toHaveCSS("opacity", "0");
  await expect(eye).toHaveCSS("opacity", "0");
  await card.hover();
  await expect(heart).toHaveCSS("opacity", "1");
  await expect(eye).toHaveCSS("opacity", "1");
  await expect(bag).toHaveCSS("background-color", "rgb(242, 242, 242)");
  await bag.hover();
  await expect(bag.locator("svg")).toHaveCSS("color", "rgb(255, 255, 255)");
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await expect(bag).toHaveCSS("background-color", "rgb(242, 242, 242)");
  await page.mouse.move(0, 0);
  await expect(heart).toHaveCSS("opacity", "0");
  await expect(eye).toHaveCSS("opacity", "0");
});
