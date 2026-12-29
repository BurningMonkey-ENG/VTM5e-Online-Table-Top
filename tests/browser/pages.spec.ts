import { gzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { contactForm, expect, openPages, openSite, stubRolls, test } from "./open-site";

type State = {
  name: string;
  path: string;
  status: number;
  /** Without the site password. */
  closed?: true;
  /** Brings the page into its state. */
  prepare?: (page: Page) => Promise<void>;
};

async function sendStubbed(page: Page, status: number, json: unknown) {
  await page.route("**/api/contact", (route) => route.fulfill({ status, json }));
  const { topic, text, send } = contactForm(page);
  await topic.selectOption({ label: "A question" });
  await text.fill("Invented question");
  await send.click();
}

// Every page and state that is built gets a line here.
const pages: State[] = [
  { name: "the site password", path: "/", status: 200, closed: true },
  { name: "/", path: "/", status: 200 },
  { name: "/dice-tray", path: "/dice-tray", status: 200 },
  {
    name: "/dice-tray with a result",
    path: "/dice-tray",
    status: 200,
    prepare: async (page) => {
      await stubRolls(page, [7, 1, 10, 7, 3]);
      await page.getByRole("button", { name: "Roll 5 dice" }).click();
      await expect(page.getByRole("img", { name: "Hunger die, skull" })).toBeVisible();
    },
  },
  {
    name: "/dice-tray with a note",
    path: "/dice-tray",
    status: 200,
    prepare: async (page) => {
      await page.getByRole("textbox", { name: "Dice", exact: true }).fill("99");
      await expect(page.getByText("The most is 30, so we changed it to 30.")).toBeVisible();
    },
  },
  {
    name: "/dice-tray with an error",
    path: "/dice-tray",
    status: 200,
    prepare: async (page) => {
      await page.getByRole("textbox", { name: "Dice", exact: true }).fill("abc");
      await expect(page.getByText("Enter a number from 1 to 30.")).toBeVisible();
    },
  },
  { name: "/dice-rules", path: "/dice-rules", status: 200 },
  { name: "/no-such-page", path: "/no-such-page", status: 404 },
  ...openPages.map(({ path }) => ({ name: path, path, status: 200 })),
  ...openPages.map(({ path }) => ({
    name: `${path} without the site password`,
    path,
    status: 200,
    closed: true as const,
  })),
  {
    name: "/contact with errors",
    path: "/contact",
    status: 200,
    closed: true,
    prepare: async (page) => {
      const { topic, email, send } = contactForm(page);
      await email.fill("mara");
      await send.click();
      await expect(topic).toHaveAccessibleDescription(/Choose what it is about\./);
    },
  },
  {
    name: "/contact after sending",
    path: "/contact",
    status: 200,
    closed: true,
    prepare: async (page) => {
      await sendStubbed(page, 200, { ok: true });
      await expect(page.getByRole("status").filter({ hasText: "was sent" })).toBeVisible();
    },
  },
  {
    name: "/contact with a message that was not sent",
    path: "/contact",
    status: 200,
    closed: true,
    prepare: async (page) => {
      await sendStubbed(page, 503, { code: "not-sent", message: "Your message was not sent." });
      await expect(page.getByRole("alert").filter({ hasText: "not sent" })).toBeVisible();
    },
  },
];

for (const { name, path, status, closed, prepare } of pages) {
  test.describe(name, () => {
    test.beforeEach(async ({ context }) => {
      if (!closed) await openSite(context);
    });

    test(`ARCH-70: ${name} has no WCAG 2.2 AA errors`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });
      await prepare?.(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    });

    test(`ARCH-74: ${name} has a title and one main heading`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(status);
      await prepare?.(page);
      await expect(page).toHaveTitle(/V5 Table/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    });

    test(`ARCH-87: ${name} loads at most 250 KB of code`, async ({ page }) => {
      const scripts: Promise<Buffer>[] = [];
      page.on("response", (response) => {
        if (response.request().resourceType() === "script") scripts.push(response.body());
      });
      await page.goto(path, { waitUntil: "networkidle" });
      await prepare?.(page);
      const bytes = (await Promise.all(scripts)).reduce((sum, js) => sum + gzipSync(js).length, 0);
      expect(bytes).toBeGreaterThan(0);
      expect(bytes).toBeLessThanOrEqual(250_000);
    });
  });
}
