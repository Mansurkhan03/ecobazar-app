import { expect, test } from "@playwright/test";
test("catalog sidebar uses global counts, rating and adjustable price bounds", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1600, height: 980 });
  await page.goto("/shop");
  const rail = page.locator(".filter-rail");
  await expect(rail.locator(".category-count")).toHaveText([
    "(8)",
    "(2)",
    "(6)",
  ]);
  await expect(rail.locator(".budget-picks a")).toHaveCount(3);
  await rail.screenshot({ path: info.outputPath("sidebar.png") });
  await rail.locator("summary").first().click();
  await expect(rail.getByRole("radio")).toHaveCount(0);
  await rail.getByRole("slider", { name: "Lower bound" }).fill("3.75");
  await expect(rail.getByLabel("Minimum price")).toHaveValue("3.75");
  await rail.getByText("Apply price").click();
  await expect(page).toHaveURL(/minPrice=375/);
  await rail.getByRole("checkbox", { name: "4 and up" }).check();
  await expect(page).toHaveURL(/minRating=4/);
  await expect(page.locator(".grid .card")).toHaveCount(1);
  await expect(rail.locator(".category-count")).toHaveText([
    "(8)",
    "(2)",
    "(6)",
  ]);
  await rail.locator(".filter-tags").getByText("Fruit").click();
  await expect(page.getByText("No matching products.")).toBeVisible();
  await page.getByText("Clear filters").click();
  await expect(page.locator(".grid .card")).toHaveCount(8);
});
