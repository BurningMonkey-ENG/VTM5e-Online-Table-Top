import type { Page } from "@playwright/test";
import {
  expect,
  hiddenSettings,
  legalPages,
  openPages,
  openSite,
  origin,
  originWithoutDatabase,
  test,
} from "./open-site";

const mainText = async (page: Page) =>
  (await page.getByRole("main").innerText()).replaceAll(/\s+/g, " ");
const contactLink = (page: Page) =>
  page.getByRole("main").locator('a[href="/contact"], a[href^="/contact?"]');

/** Each fact stands somewhere on the page, in whatever words. */
async function expectFacts(page: Page, facts: Record<string, RegExp>) {
  const text = await mainText(page);
  for (const [fact, words] of Object.entries(facts)) expect.soft(text, fact).toMatch(words);
}

for (const { path, title } of openPages) {
  test(`PERM-4, PERM-A1, PERM-A2, DATA-70: ${path} opens without the site password, with all its files`, async ({
    page,
  }) => {
    const refused: string[] = [];
    page.on("response", (response) => {
      const kind = response.request().resourceType();
      if (["script", "stylesheet", "font", "image"].includes(kind) && response.status() >= 400) {
        refused.push(response.url());
      }
    });
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page.getByLabel("Site password", { exact: true })).toHaveCount(0);
    expect(refused).toEqual([]);
    // Behind the password stands the tray, and a page that is open does not say so.
    const bar = page.getByRole("banner");
    await expect(bar.getByRole("link", { name: "V5 Table" })).toHaveAttribute("href", "/");
    await expect(bar.getByRole("link", { name: "Dice tray" })).toHaveCount(0);
  });
}

test("PERM-4: with the site password, the open pages lead to the tray too", async ({
  context,
  page,
}) => {
  await openSite(context);
  for (const { path, title } of openPages) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Dice tray" }).first(),
    ).toBeVisible();
  }
});

test("DATA-70, DATA-76: every page links to the legal pages and the contact form", async ({
  context,
  page,
}) => {
  const expectLinks = async (path: string) => {
    await page.goto(path);
    const links = page.getByRole("navigation", { name: "Legal" }).getByRole("link");
    const found = await links.evaluateAll((all) =>
      all.map((link) => ({ path: link.getAttribute("href"), title: link.textContent?.trim() })),
    );
    expect(found, path).toEqual(openPages);
  };
  for (const path of ["/", "/no-such-page", "/privacy", "/contact"]) await expectLinks(path);
  await openSite(context);
  for (const path of ["/", "/dice-tray", "/dice-rules", "/no-such-page", "/terms"]) {
    await expectLinks(path);
  }
});

test("PERM-9: the open pages ask search engines not to list them", async ({ request }) => {
  for (const { path } of openPages) {
    expect((await request.get(path)).headers()["x-robots-tag"], path).toContain("noindex");
  }
});

test("DATA-71, DATA-76, DATA-78, DATA-43, DATA-44: one table for three kinds of data, and both pages give the same times", async ({
  page,
}) => {
  await page.goto("/privacy");
  const table = page.getByRole("main").getByRole("table");
  await expect(table).toHaveCount(1);
  const heads = await table.getByRole("columnheader").allInnerTexts();
  for (const [place, words] of [/what|data/i, /why/i, /who/i, /how long/i, /risk/i].entries()) {
    expect(heads[place]).toMatch(words);
  }
  const rows = await table
    .locator("tbody tr")
    .evaluateAll((all) =>
      all.map((row) => [...row.children].map((cell) => cell.textContent?.trim() ?? "")),
    );
  expect(rows).toHaveLength(3);
  for (const row of rows) {
    expect(row).toHaveLength(heads.length);
    for (const cell of row) expect(cell).toMatch(/\w/);
  }
  const times: string[] = [];
  for (const [what, time] of [
    [/message/i, /\b(6|six) months/i],
    [/network address/i, /\b24 hours/i],
    [/cookie/i, /\b30 days/i],
  ] as const) {
    const row = rows.find((cells) => what.test(cells[0] ?? ""));
    expect(row?.[3], String(what)).toMatch(time);
    times.push(...(row?.[3]?.match(/\b\w+ (hours?|days?|months?|years?)\b/gi) ?? []));
  }

  await page.goto("/data-retention");
  const retention = await mainText(page);
  for (const what of [/message/i, /network address/i, /cookie/i]) expect(retention).toMatch(what);
  for (const time of times) expect(retention.toLowerCase()).toContain(time.toLowerCase());
});

test("DATA-72, DATA-73, DATA-78: the policy says what the law asks for", async ({ page }) => {
  await page.goto("/privacy");
  await expectFacts(page, {
    "who runs the site": /private person/i,
    "without a company": /company/i,
    "reason: safety": /legitimate interest/i,
    "reason: consent": /consent/i,
    "the host": /Vercel/,
    "the database": /Neon/,
    "the mail service": /Brevo/,
    "place of the data": /Frankfurt|Germany/,
    "companies from outside the EU": /outside (of )?the (EU|European Union)/i,
    "who could look": /technical/i,
    "copy in the mailbox": /mailbox/i,
    "right to see": /\b(see|access|copy of)\b/i,
    "right to correct": /correct/i,
    "right to delete": /delete/i,
    "right to object": /object/i,
    "right to complain": /data protection authority/i,
    "time for an answer": /(one|1|a) month/i,
    "decisions by machines": /machine|automat/i,
    "the wait after too many tries": /too many[^.]*wait/i,
    "backups (DATA-48)": /backup[^.]*30 days/i,
    "a check before an answer (DATA-77)": /check that the data is yours/i,
    age: /\b16\b/,
    "rolls in the tray": /roll[^.]*never stored|never store[^.]*roll/i,
    "rolls from a sheet, later (DATA-78)": /rolls from a sheet will be (saved|stored)/i,
  });
  await expect(contactLink(page).first()).toBeVisible();
});

test("DATA-76, DATA-77: the page on removal says how to ask, and what stays", async ({ page }) => {
  await page.goto("/data-retention");
  await expectFacts(page, {
    "the topic": /My personal data/i,
    "no reason needed": /reason/i,
    "an email for the answer": /email/i,
    "time for the answer": /(one|1|a) month/i,
    "backups (DATA-48)": /backup[^.]*30 days|30 days[^.]*backup/i,
    "who asks is checked first": /before we send, correct or delete[^.]*check that it is yours/i,
    "through the stored email": /write to the email that was given in it/i,
    "data goes only to the stored email": /send data only to that email/i,
    "a report stays secret": /do not[^.]*tell you whether someone wrote to us about you/i,
    "without an email, nothing is sent": /no email[^.]*\.[^.]*not send it to anyone/i,
    "rolls from a sheet, later (DATA-78)": /rolls from a sheet will be (saved|stored)/i,
  });
  await expect(contactLink(page).first()).toBeVisible();
});

test("DATA-80, DATA-88, DATA-90, PERM-203: the terms", async ({ page }) => {
  await page.goto("/terms");
  await expect(
    page.getByRole("heading", { name: "What we are not responsible for" }),
  ).toBeVisible();
  await expectFacts(page, {
    free: /\bfree\b/i,
    "fan project": /fan project/i,
    "student project": /student project/i,
    "not always there": /always/i,
    age: /\b16\b/,
    "PERM-203: illegal": /illegal/i,
    "PERM-203: minors": /sexual content about minors/i,
    "PERM-203: sexual images": /sexual images/i,
    "PERM-203: gore": /\bgore\b/i,
    "PERM-203: hate": /\bhate/i,
    "PERM-203: threats": /threat/i,
    "PERM-203: private facts": /private facts/i,
    "PERM-203: book text": /book text/i,
    "PERM-203: works of others": /permission/i,
    "links count too": /\blinks?\b/i,
    "how to report": /Report a person or a text/i,
    "who decides": /decide/i,
    "own responsibility": /responsible for what (they|you) (write|link)/i,
    "no check": /not check/i,
    "as it is": /as it is/i,
    "texts can be lost": /\blost\b/i,
    "limits of the law": /as far as the law allows/i,
  });
  await expect(contactLink(page).first()).toBeVisible();
});

test("DATA-78: policy, retention page and terms do not name what is not built yet", async ({
  page,
}) => {
  for (const path of ["/privacy", "/data-retention", "/terms"]) {
    await page.goto(path);
    expect(await mainText(page), path).not.toMatch(
      /strike|appeal|block list|blocked|delete my account|username|chronicle|snippet|coterie|sign[- ]?up/i,
    );
  }
});

test("DATA-81: the accessibility page names the goal, the gaps and the last check", async ({
  page,
}) => {
  await page.goto("/accessibility");
  await expectFacts(page, {
    goal: /WCAG 2\.2[^.]*\bAA\b/,
    gaps: /known|gap/i,
    "day of the last check": /\b\d{1,2} (December|January) 20\d\d\b/,
  });
  await expect(contactLink(page).first()).toBeVisible();
});

test("DATA-84, ARCH-10: no address of the owner or the mail account, and no secret, reaches a browser", async ({
  page,
}) => {
  const seen: string[] = [];
  const reads: Promise<unknown>[] = [];
  page.on("response", (response) => {
    if (!["document", "script", "fetch"].includes(response.request().resourceType())) return;
    const read = response.text().then((text) => seen.push(text));
    reads.push(read.catch(() => {})); // A redirect or a page that was left has no text.
  });
  for (const path of ["/", ...openPages.map((each) => each.path)]) {
    await page.goto(path, { waitUntil: "networkidle" });
    seen.push(await page.content());
  }
  await Promise.all(reads);
  expect(seen.length).toBeGreaterThan(openPages.length);
  const all = seen.join("\n");
  for (const hidden of hiddenSettings) expect(all).not.toContain(hidden);
});

test.describe("ARCH-92: without a database", () => {
  test("ARCH-92: the legal pages and the contact form open", async ({ page }) => {
    for (const { path, title } of openPages) {
      const response = await page.goto(originWithoutDatabase + path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    }
  });

  test("ARCH-92: the site password works, and front page, tray and rules open", async ({
    context,
    page,
  }) => {
    await openSite(context, originWithoutDatabase);
    for (const [path, title] of [
      ["/", /\w/],
      ["/dice-tray", "Dice tray"],
      ["/dice-rules", "Dice rules"],
    ] as const) {
      const response = await page.goto(originWithoutDatabase + path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      // The tray holds the field too, in a dialog that is closed (ARCH-33).
      await expect(page.getByLabel("Site password", { exact: true })).toBeHidden();
    }
  });
});

test("ARCH-90, PERM-4: the health address says yes or no and nothing else, without the site password", async ({
  request,
}) => {
  for (const [at, status, ok] of [
    [origin, 200, true],
    [originWithoutDatabase, 503, false],
  ] as const) {
    const answer = await request.get(`${at}/api/health`);
    expect(answer.status(), at).toBe(status);
    expect(await answer.json()).toEqual({ ok });
    expect(answer.headers()["cache-control"]).toContain("no-store");
  }
});

test("DATA-62: the legal pages set no cookie", async ({ context, page }) => {
  for (const { path } of legalPages) await page.goto(path);
  expect(await context.cookies()).toEqual([]);
});
