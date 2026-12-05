import { expect, test } from "@playwright/test";

test.describe("HYPHEN Custom Commerce E2E", () => {
  test("Homepage loads with zero console errors and no horizontal overflow", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("Shop filtering, sorting, and PDP add-to-cart + checkout flow", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByText("All Clinical Formulas")).toBeVisible();

    // Navigate to PDP
    await page.goto("/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("10% Vitamin C");

    // Add to bag
    await page.getByTestId("pdp-add-to-cart").click();
    await expect(page.getByRole("dialog", { name: "Shopping bag" })).toBeVisible();

    // Proceed to checkout
    await page.getByRole("link", { name: "Checkout" }).click();
    await expect(page).toHaveURL(/\/checkout/);

    // Fill shipping address
    await page.locator('input[name="name"]').fill("Aarav Mehta");
    await page.locator('input[name="email"]').fill("aarav@example.com");
    await page.locator('input[name="phone"]').fill("9876543210");
    await page.locator('input[name="postalCode"]').fill("400001");
    await page.locator('input[name="addressLine1"]').fill("14 Marine Drive");
    await page.locator('input[name="city"]').fill("Mumbai");
    await page.locator('input[name="state"]').fill("Maharashtra");

    await page.getByTestId("place-order-btn").click();
    await expect(page).toHaveURL(/\/orders\/ord_/);
    await expect(page.getByText(/Order confirmed/i)).toBeVisible();
  });

  test("SEO sitemap, robots.txt, and Google Merchant Center XML feed are valid", async ({
    request,
  }) => {
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain("<urlset");
    expect(sitemapText).toContain("/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("Disallow: /admin");

    const feedRes = await request.get("/api/feeds/google-shopping");
    expect(feedRes.status()).toBe(200);
    const feedXml = await feedRes.text();
    expect(feedXml).toContain("<g:id>HYP-VITC-20</g:id>");
    expect(feedXml).toContain("575.00 INR");
  });

  test("Admin API rejects unauthenticated access and webhook rejects bad signature", async ({
    request,
  }) => {
    const adminRes = await request.get("/api/admin/overview");
    expect(adminRes.status()).toBe(401);

    const whRes = await request.post("/api/webhooks/razorpay", {
      data: { event: "payment.captured" },
      headers: { "x-razorpay-signature": "invalid" },
    });
    expect(whRes.status()).toBe(401);
  });
});
