import { gzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Every page and state that is built gets a line here.
const pages = [
  { path: "/", status: 200 },
  { path: "/no-such-page", status: 404 },
];

for (const { path, status } of pages) {
  test(`ARCH-70: ${path} has no WCAG 2.2 AA errors`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
      .analyze();
    expect(violations).toEqual([]);
  });

  test(`ARCH-74: ${path} has a title and one main heading`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);
    await expect(page).toHaveTitle(/V5 Table/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test(`ARCH-87: ${path} loads at most 250 KB of code`, async ({ page }) => {
    const scripts: Promise<Buffer>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") scripts.push(response.body());
    });
    await page.goto(path, { waitUntil: "networkidle" });
    const bytes = (await Promise.all(scripts)).reduce((sum, js) => sum + gzipSync(js).length, 0);
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThanOrEqual(250_000);
  });
}
