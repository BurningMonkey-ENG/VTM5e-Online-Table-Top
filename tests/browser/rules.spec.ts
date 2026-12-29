import type { Page } from "@playwright/test";
import { expect, openPages, openSite, origin, test } from "./open-site";

const notice =
  "Portions of the materials are the copyrights and trademarks of Paradox Interactive AB, and are used with permission. All rights reserved. For more information please visit worldofdarkness.com.";
const unofficial = "V5 Table is a fan project. It is not official World of Darkness material.";
const textOf = async (page: Page) =>
  (await page.locator("body").innerText()).replaceAll(/\s+/g, " ");

test("DICE-94, PERM-A1, PERM-A4: a visitor finds the rules, and all five homebrew rules show as on", async ({
  context,
  page,
}) => {
  await openSite(context);
  await page.goto("/");
  await page.getByRole("link", { name: "Dice tray" }).first().click();
  await page.getByRole("link", { name: "Read the homebrew rules" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dice rules" })).toBeVisible();
  for (const name of ["Always", "Homebrew", "The result"]) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  }
  for (const name of [
    "Skulls subtract",
    "10s give bonus dice",
    "Willpower as often as you like",
    "Normal 10s keep a crit clean",
    "Full trackers take no dice",
  ]) {
    await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
  }
  await expect(page.getByText("Off at this table")).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the dice tray" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dice tray" })).toBeVisible();
});

for (const { path, name = path } of [
  { path: "/", name: "the site password" },
  { path: "/" },
  { path: "/dice-tray" },
  { path: "/dice-rules" },
  { path: "/no-such-page" },
  { path: "/privacy" },
  { path: "/contact" },
  ...openPages.map(({ path }) => ({ path, name: `${path} without the site password` })),
]) {
  test.describe(name, () => {
    test.beforeEach(async ({ context }) => {
      if (name === path) await openSite(context);
    });

    test(`DATA-62, DATA-91, DATA-92, DATA-93, ARCH-78: ${name} has logo, notices and language, and loads nothing from others`, async ({
      page,
    }) => {
      const hosts = new Set<string>();
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.protocol.startsWith("http")) hosts.add(url.origin);
      });
      await page.goto(path, { waitUntil: "networkidle" });
      expect([...hosts]).toEqual([origin]);

      const text = await textOf(page);
      expect(text.split(notice)).toHaveLength(2);
      expect(text.split("Paradox Interactive")).toHaveLength(2);
      expect(text).toContain(unofficial);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");

      const logo = page.getByRole("img", { name: "Dark Pack", exact: true });
      await logo.scrollIntoViewIfNeeded();
      await expect(logo).toBeVisible();
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .not.toBe(0);
      const box = await logo.boundingBox();
      // The file is 384 by 385 pixels.
      expect((box?.width ?? 0) / (box?.height ?? 1)).toBeCloseTo(384 / 385, 1);
    });

    test(`ARCH-75: ${name} fits on 320 pixels, and with text of 200 percent`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      const tooWide = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      expect(await tooWide()).toBeLessThanOrEqual(0);

      await page.setViewportSize({ width: 640, height: 640 });
      const size = () =>
        page
          .getByText("V5 Table is a fan project.")
          .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
      const before = await size();
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      expect(await size()).toBeCloseTo(before * 2, 0);
      expect(await tooWide()).toBeLessThanOrEqual(0);
    });
  });
}

test("spec.md section 4: no page links to what is not built yet", async ({ context, page }) => {
  await openSite(context);
  const paths = ["/", "/dice-tray", "/dice-rules", "/no-such-page"];
  for (const path of [...paths, ...openPages.map((each) => each.path)]) {
    await page.goto(path);
    const links = await page
      .locator("a[href]")
      .evaluateAll((all) => all.map((link) => (link as HTMLAnchorElement).href));
    const inside = new Set(
      links.filter((link) => link.startsWith(origin) && new URL(link).pathname !== path),
    );
    expect(inside.size).toBeGreaterThan(0);
    for (const link of inside) expect((await page.request.get(link)).status(), link).toBe(200);
  }
});

test("ARCH-35: offline, every page says so and can still be read", async ({ context, page }) => {
  await openSite(context);
  for (const path of ["/", "/dice-rules", "/no-such-page", "/privacy", "/contact"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const title = await page.getByRole("heading", { level: 1 }).innerText();
    const bar = page.getByText("You are offline");
    await expect(bar).toHaveCount(0);
    await context.setOffline(true);
    await expect(bar.first(), path).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await context.setOffline(false);
    await expect(bar).toHaveCount(0);
  }
});
