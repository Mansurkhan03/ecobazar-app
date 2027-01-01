import { test, expect } from "@playwright/test";

const site = "http://127.0.0.1:5185";
const signOut = (page) => page.getByRole("button", { name: "Sign out" });
const signIn = (page) =>
  page.getByRole("button", { name: "Sign in", exact: true });

async function customer(page, respond) {
  const calls = [];
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.slice(4);
    const auth = request.headers().authorization;
    if (path === "/auth/logout") {
      calls.push([request.method(), auth]);
      return respond(route);
    }
    if (path === "/cart")
      return route.fulfill({
        json: {
          items: auth
            ? [
                {
                  product: {
                    id: 1,
                    name: "Private basket",
                    images: [],
                    currency: "UZS",
                    price: 100,
                  },
                  quantity: 2,
                },
              ]
            : [],
        },
      });
    if (path === "/auth/login")
      return route.fulfill({ json: { token: "fresh" } });
    if (path === "/wishlist") return route.fulfill({ json: [] });
    if (path === "/me" && auth)
      return route.fulfill({
        json: {
          name: "Buyer",
          addresses: [{ id: 7, address: "Private address" }],
        },
      });
    return route.abort();
  });
  await page.goto(site + "/login");
  await page.evaluate(() => {
    sessionStorage.setItem("access", "customer");
    sessionStorage.setItem("checkoutAttempt", "private quote");
    localStorage.setItem("access", "old");
    localStorage.setItem("checkoutAttempt", "legacy");
    localStorage.setItem("preference", "keep");
  });
  await page.goto(site + "/account");
  await expect(
    page.getByText("Private address", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Preview cart (1)" }),
  ).toBeVisible();
  return calls;
}

async function signedOut(page) {
  await expect(signIn(page)).toBeVisible({ timeout: 1500 });
  await expect(page).toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByText("Private address", { exact: false })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "Preview cart", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Sign Up", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      [sessionStorage, localStorage].flatMap((storage) =>
        ["access", "checkoutAttempt"].map((key) => storage.getItem(key)),
      ),
    ),
  ).toEqual([null, null, null, null]);
  expect(await page.evaluate(() => localStorage.getItem("preference"))).toBe(
    "keep",
  );
}

for (const outcome of ["offline", "online", "503"]) {
  test(
    "customer signs out locally and stays signed out after reload — " + outcome,
    async ({ page }) => {
      const calls = await customer(page, (route) =>
        outcome === "offline"
          ? route.abort("internetdisconnected")
          : route.fulfill({ status: outcome === "online" ? 204 : 503 }),
      );
      await signOut(page).click();
      await signedOut(page);
      await expect.poll(() => calls).toEqual([["POST", "Bearer customer"]]);
      if (outcome !== "online")
        await expect(
          page.getByText(/signed out on this device/i),
        ).toBeVisible();
      await page.reload();
      await signedOut(page);
      await page.goto(site + "/account");
      await expect(signIn(page)).toBeVisible();
    },
  );
}

test("logout bypasses busy profile and cart loads and a late 401 cannot clear a new login", async ({
  page,
}) => {
  const delayed = Promise.withResolvers();
  const calls = await customer(page, async (route) => {
    await delayed.promise;
    await route.fulfill({ status: 401 });
  });
  const profile = Promise.withResolvers(),
    cart = Promise.withResolvers();
  for (const [path, started] of [
    ["me", profile],
    ["cart", cart],
  ]) {
    await page.route(
      "**/api/" + path,
      async (route) => {
        started.resolve();
        await delayed.promise;
        await route.fulfill({ status: 401 });
      },
      { times: 1 },
    );
  }
  await page.reload();
  await Promise.all([profile.promise, cart.promise]);
  await signOut(page).click();
  await signedOut(page);
  await expect.poll(() => calls).toHaveLength(1);
  await page.getByLabel("Email").fill("next@example.test");
  await page.getByLabel("Password").fill("password");
  await signIn(page).click();
  await expect(signOut(page)).toBeVisible({ timeout: 1500 });
  const done = page.waitForResponse("**/api/auth/logout");
  delayed.resolve();
  await done;
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Buyer");
  expect(await page.evaluate(() => sessionStorage.getItem("access"))).toBe(
    "fresh",
  );
});

test("a hung server does not block sign-out and revocation times out", async ({
  page,
}) => {
  const stalled = Promise.withResolvers();
  const calls = await customer(page, async (route) => {
    await stalled.promise;
    await route.fulfill({ status: 204 });
  });
  try {
    await signOut(page).click();
    await signedOut(page);
    await expect.poll(() => calls).toHaveLength(1);
    await expect(page.getByText(/signed out on this device/i)).toBeVisible({
      timeout: 6000,
    });
    await signedOut(page);
  } finally {
    stalled.resolve();
  }
});
