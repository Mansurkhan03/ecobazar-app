import { test, expect } from "@playwright/test";
import {
  nextCheck,
  retryDelay,
} from "../src/features/orders/trackingPolicy.js";
const site = "http://127.0.0.1:5185";
async function track(page, responses) {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 3000));
  await page.addInitScript(() => sessionStorage.setItem("access", "buyer"));
  const order = {
    id: 1,
    number: "EC-1",
    items: [],
    total: 100,
    currency: "USD",
    deliveryFee: 0,
    status: "placed",
    payment: "payme",
    paymentStatus: "paid",
  };
  let reads = 0;
  await page.route("**/api/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/api/orders/2") return r.fallback();
    if (path !== "/api/orders/1")
      return r.fulfill({ json: path === "/api/cart" ? { items: [] } : [] });
    const reply = responses[reads++];
    if (typeof reply === "function") return reply(r);
    return r.fulfill({ json: { ...order, ...reply } });
  });
  await page.goto(site + "/orders/1");
  return () => reads;
}
test("payment settles, shipment polling survives a 503 and stops on delivery", async ({
  page,
}) => {
  const reads = await track(page, [
    { paymentStatus: "pending" },
    {},
    (r) => r.fulfill({ status: 503, json: { detail: "Unavailable" } }),
    { status: "shipped" },
    { status: "delivered" },
  ]);
  await expect(page.locator(".payme-status")).toContainText("Pending");
  await page.clock.fastForward(5000);
  await expect(page.locator(".payme-status")).toContainText("Paid");
  await page.clock.fastForward(30000);
  await expect(page.getByRole("alert")).toContainText("Unavailable");
  await expect(page.getByText("EC-1")).toBeVisible();
  await page.clock.fastForward(5000);
  await expect(page.locator('[aria-current="step"]')).toHaveText("shipped");
  await page.clock.fastForward(30000);
  await expect(page.locator('[aria-current="step"]')).toHaveText("delivered");
  await page.clock.fastForward(60000);
  expect(reads()).toBe(5);
});
test("first read retries offline and respects Retry-After before stopping on 404", async ({
  page,
}) => {
  const reads = await track(page, [
    (r) => r.abort(),
    (r) =>
      r.fulfill({
        status: 429,
        headers: { "Retry-After": "20" },
        json: { detail: "Slow down" },
      }),
    (r) => r.fulfill({ status: 404, json: { detail: "Missing" } }),
  ]);
  await expect(page.getByRole("alert")).toBeVisible();
  await page.clock.fastForward(5000);
  await expect(page.getByRole("alert")).toContainText("Slow down");
  await page.clock.fastForward(19000);
  expect(reads()).toBe(2);
  await page.clock.fastForward(1000);
  await expect(page.getByRole("alert")).toContainText("Missing");
  await page.clock.fastForward(60000);
  expect(reads()).toBe(3);
});

test("tracking intervals are independent and retries are bounded", () => {
  expect(nextCheck({ paymentStatus: "pending", status: "cancelled" })).toBe(
    5000,
  );
  expect(nextCheck({ paymentStatus: "paid", status: "packing" })).toBe(30000);
  expect(nextCheck({ status: "cancelled" })).toBeNull();
  expect(
    nextCheck({ status: "delivered", returns: [{ status: "approved" }] }),
  ).toBe(30000);
  expect(
    nextCheck({ status: "delivered", refunds: [{ status: "pending" }] }),
  ).toBe(30000);
  expect([0, 1, 2, 3, 4, 5].map((i) => retryDelay({ status: 503 }, i))).toEqual(
    [5000, 10000, 20000, 30000, 60000, 60000],
  );
  for (const status of [401, 403, 404])
    expect(retryDelay({ status }, 0)).toBeNull();
});

test("manual refresh replaces the retry and leaving cancels checks", async ({
  page,
}) => {
  const reads = await track(page, [
    (r) => r.fulfill({ status: 502, json: { detail: "Gateway" } }),
    { status: "packing" },
  ]);
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(page.locator('[aria-current="step"]')).toHaveText("packing");
  await page.clock.fastForward(5000);
  await page.getByRole("link", { name: /Shop$/, exact: true }).first().click();
  await expect(page).toHaveURL(site + "/shop");
  await page.clock.fastForward(60000);
  expect(reads()).toBe(2);
});

test("switching orders aborts an in-flight read", async ({ page }) => {
  let unlock;
  const blocked = new Promise((resolve) => {
    unlock = resolve;
  });
  const started = page.waitForRequest("**/api/orders/1");
  await page.route("**/api/orders/2", (r) =>
    r.fulfill({
      json: {
        id: 2,
        number: "EC-2",
        currency: "USD",
        items: [],
        total: 0,
        deliveryFee: 0,
        status: "delivered",
      },
    }),
  );
  await track(page, [
    async (r) => {
      await blocked;
      await r.fulfill({ json: { number: "EC-1", items: [], currency: "USD" } });
    },
  ]);
  await started;
  const aborted = page.waitForEvent("requestfailed", (req) =>
    req.url().endsWith("/api/orders/1"),
  );
  await page.evaluate(() => {
    history.pushState({}, "", "/orders/2");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await aborted;
  unlock();
  await expect(page.getByText("EC-2")).toBeVisible();
  await expect(page.getByText("EC-1")).toHaveCount(0);
});
