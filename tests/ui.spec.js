import { test, expect } from "@playwright/test";

test("login prevents repeat submission and links the email error", async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/api/**", async (route) => {
    if (route.request().url().endsWith("/auth/login")) {
      await gate;
      return route.fulfill({
        status: 422,
        json: {
          detail: "Invalid login",
          violations: [{ propertyPath: "email", message: "Unknown email" }],
        },
      });
    }
    return route.fulfill({
      json: { items: [], currency: "UZS", storeName: "Ecobazar" },
    });
  });
  await page.goto("http://127.0.0.1:5185/login");
  const email = page.locator('input[type="email"]');
  await email.fill("guest@example.test");
  await page.getByLabel("Password").fill("test");
  const submit = page.locator("form button[type=submit]");
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveAttribute("aria-busy", "true");
  release();
  await expect(email).toHaveAccessibleDescription("Unknown email");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(submit).toBeEnabled();
});
