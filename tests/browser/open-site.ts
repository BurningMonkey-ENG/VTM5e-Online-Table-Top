import { type BrowserContext, test as base, expect, type Page } from "@playwright/test";

export { expect };

export const origin = "http://localhost:3100";
/** The site password of the app under test. Invented. */
export const sitePassword = "only-for-tests-0123456789";

const part = () => Math.floor(Math.random() * 256);

/** Every test has a network address of its own, so that the limits of one do not stop another. */
export const test = base.extend({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright asks for this pattern.
  extraHTTPHeaders: async ({}, use) => {
    await use({ "x-test-address": `10.${part()}.${part()}.${part()}` });
  },
});

/** Enters the site password. The cookie stays in the context. */
export async function openSite(context: BrowserContext) {
  const answer = await context.request.post("/api/site-password", {
    headers: { origin },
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
