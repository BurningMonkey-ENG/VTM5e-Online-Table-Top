import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type BrowserContext, test as base, expect, type Page } from "@playwright/test";

export { expect };

export const origin = "http://localhost:3100";
/** The site password of the app under test. Invented. */
export const sitePassword = "only-for-tests-0123456789";

// The settings of start-app.ts, invented as well.
/** The same app, but its database is out of reach (ARCH-92). */
export const originWithoutDatabase = "http://localhost:3101";
export const jobSecret = "invented-for-the-daily-job-0123456789";
/** What no page, script, answer or error may hold (DATA-84, ARCH-10). */
export const hiddenSettings = [
  "app-sender@example.com",
  "site-owner@example.com",
  "invented-mail-key",
  jobSecret,
  sitePassword,
];
/** The mails that the app has sent, from its local list (ARCH-8). */
export function sentMails(): { subject: string; text: string }[] {
  const path = join(tmpdir(), "v5-table-browser-tests-mails.jsonl");
  try {
    return readFileSync(path, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch {
    return []; // No mail yet.
  }
}
/** Everything the app has logged. */
export const appLog = () => readFileSync(join(tmpdir(), "v5-table-browser-tests.log"), "utf8");

/** The pages with text only, open without the site password (PERM-4). */
export const legalPages = [
  { path: "/privacy", title: "Privacy policy" },
  { path: "/data-retention", title: "Data retention and removal" },
  { path: "/terms", title: "Terms" },
  { path: "/accessibility", title: "Accessibility" },
] as const;
export const openPages = [...legalPages, { path: "/contact", title: "Contact" }] as const;

const part = () => Math.floor(Math.random() * 256);

/** Every test has a network address of its own, so that the limits of one do not stop another. */
export const test = base.extend({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright asks for this pattern.
  extraHTTPHeaders: async ({}, use) => {
    await use({ "x-test-address": `10.${part()}.${part()}.${part()}` });
  },
});

/** Enters the site password. The cookie stays in the context. */
export async function openSite(context: BrowserContext, at = origin) {
  const answer = await context.request.post(`${at}/api/site-password`, {
    headers: { origin: at },
    data: { password: sitePassword },
  });
  expect(answer.status()).toBe(200);
}

/** Answers each roll with the next faces, or with none at all. Returns what the page has sent. */
export async function stubRolls(page: Page, ...answers: (number[] | "no answer")[]) {
  const sent: unknown[] = [];
  await page.route("**/api/roll", async (route) => {
    const answer = answers[sent.length];
    sent.push(route.request().postDataJSON());
    if (Array.isArray(answer)) await route.fulfill({ json: { faces: answer } });
    else await route.abort();
  });
  return sent;
}

/** The parts of the contact form. */
export const contactForm = (page: Page) => ({
  topic: page.getByRole("combobox", { name: "What is it about?" }),
  text: page.getByRole("textbox", { name: "Message" }),
  email: page.getByRole("textbox", { name: /^Your email/ }),
  send: page.getByRole("button", { name: "Send message" }),
});
