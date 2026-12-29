import type { APIRequestContext, Page } from "@playwright/test";
import { expect, openSite, origin, sitePassword, test } from "./open-site";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });
const field = (page: Page) => page.getByLabel("Site password", { exact: true });
const goOn = (page: Page) => page.getByRole("button", { name: "Go on" });
const send = (request: APIRequestContext, path: string, data: unknown) =>
  request.post(path, { headers: { origin }, data });
const enter = (request: APIRequestContext, password: string) =>
  send(request, "/api/site-password", { password });
const refusal = (code: string) => ({ code, message: expect.stringMatching(/\w/) });

// These send requests without a page, so one browser is enough.
test.describe("requests", () => {
  test.skip(({ browserName }) => browserName !== "chromium");

  test("PERM-3, PERM-90, PERM-91, PERM-94: no request but the password works before it is entered", async ({
    request,
  }) => {
    const answers: unknown[] = [];
    for (const [method, path] of [
      ["POST", "/api/roll"],
      ["POST", "/api/no-such-request"],
      ["POST", "/dice-tray"],
      ["PUT", "/"],
      ["PATCH", "/no-such-page"],
      ["DELETE", "/api/site-password-2"],
      ["POST", "/api/contact-2"],
      ["POST", "/api/contact/x"],
      ["POST", "/api/health/x"],
      ["POST", "/api/daily-job/x"],
    ] as const) {
      const answer = await request.fetch(path, {
        method,
        headers: { origin },
        data: { dice: 1 },
      });
      expect(answer.status(), `${method} ${path}`).toBe(401);
      answers.push(await answer.json());
    }
    expect(answers[0]).toEqual(refusal("site-password"));
    for (const answer of answers) expect(answer).toEqual(answers[0]);
  });

  test("PERM-3, PERM-4: the data of a page is as closed as the page", async ({ request }) => {
    const kinds: Record<string, string>[] = [
      {},
      { rsc: "1" },
      { rsc: "1", "next-router-prefetch": "1" },
    ];
    for (const headers of kinds) {
      for (const path of ["/dice-tray", "/dice-tray?_rsc=1", "/dice-rules"]) {
        const text = await (await request.get(path, { headers })).text();
        expect(text).not.toContain("Homebrew dice");
        expect(text).not.toContain("Skulls subtract");
      }
    }
  });

  test("PERM-3, PERM-91: the addresses of page data answer like every other address", async ({
    page,
    request,
  }) => {
    const seen: unknown[] = [];
    for (const path of [
      "/no-such-page",
      "/_next/data/x/dice-rules.json",
      "/_next/data/x/no-such-page.json",
      "/_next/data/x/index.json",
    ]) {
      const response = await page.goto(path);
      const get = await request.get(path);
      const data = await request.get(path, { headers: { "x-nextjs-data": "1" } });
      const post = await send(request, path, {});
      seen.push({
        text: await page.locator("body").innerText(),
        title: await page.title(),
        gets: [response, get].map((answer) => [
          answer?.status(),
          answer?.headers()["content-type"],
        ]),
        data: [data.status(), data.headers()["content-type"]],
        post: [post.status(), await post.json()],
      });
    }
    for (const answer of seen) expect(answer).toEqual(seen[0]);
  });

  test("PERM-3: the page of the password is never stored", async ({ request }) => {
    for (const path of ["/", "/dice-tray", "/dice-rules", "/no-such-page", "/site-password"]) {
      for (const headers of [{}, { rsc: "1" }] as Record<string, string>[]) {
        const answer = await request.get(path, { headers });
        expect(answer.headers()["cache-control"], path).toContain("no-store");
      }
    }
  });

  test("PERM-5: a pass that is made up or changed opens nothing", async ({ context, request }) => {
    await openSite(context);
    const pass = (await context.cookies()).find((cookie) => cookie.name === "v5-site")?.value ?? "";
    expect(pass).not.toBe("");
    const changed = (pass.startsWith("1") ? "2" : "1") + pass.slice(1);
    for (const [value, status] of [
      ["1", 401],
      [changed, 401],
      [pass, 200],
    ] as const) {
      const answer = await request.post("/api/roll", {
        headers: { origin, cookie: `v5-site=${value}` },
        data: { dice: 1 },
      });
      expect(answer.status()).toBe(status);
    }
  });

  test("PERM-A20, ARCH-32: a wrong password is refused, and gives no cookie", async ({
    context,
  }) => {
    const answer = await enter(context.request, "wrong-password-here");
    expect(answer.status()).toBe(401);
    expect(await answer.json()).toEqual(refusal("wrong-password"));
    expect(await context.cookies()).toEqual([]);
  });

  test("PERM-6, ARCH-55: 10 wrong tries, then the address waits, but not a browser that is open", async ({
    context,
    request,
  }) => {
    await openSite(context);
    for (let n = 0; n < 10; n++) await enter(request, "wrong-password-here");
    const answer = await enter(request, sitePassword);
    expect(answer.status()).toBe(429);
    const { waitSeconds, ...rest } = await answer.json();
    expect(rest).toEqual({
      code: "too-many-tries",
      message: expect.stringMatching(/\d+ minutes?/),
    });
    expect(waitSeconds).toBeGreaterThan(14 * 60);
    expect(waitSeconds).toBeLessThanOrEqual(15 * 60);
    expect(answer.headers()["retry-after"]).toBe(String(waitSeconds));
    expect((await send(context.request, "/api/roll", { dice: 1 })).status()).toBe(200);
  });

  test("ARCH-11: a request from another site is refused before anything else", async ({
    context,
  }) => {
    const request = context.request;
    const elsewhere = ["https://example.com", `${origin}.example.com`, "null", undefined];
    const refuse = async (path: string, data: unknown) => {
      for (const from of elsewhere) {
        const answer = await request.post(path, { headers: from ? { origin: from } : {}, data });
        expect(answer.status(), `${path} from ${from}`).toBe(403);
        expect(await answer.json()).toEqual(refusal("wrong-origin"));
      }
    };
    await refuse("/api/roll", { dice: 1 });
    await refuse("/api/site-password", { password: sitePassword });
    expect(await context.cookies()).toEqual([]);
    await openSite(context);
    await refuse("/api/roll", { dice: 1 });
  });

  test("ARCH-32: a request that is not JSON gets a code and a sentence", async ({ context }) => {
    await openSite(context);
    for (const path of ["/api/site-password", "/api/roll"]) {
      const answer = await context.request.post(path, {
        headers: { origin, "content-type": "application/json" },
        data: Buffer.from("{"),
      });
      expect(answer.status()).toBe(400);
      expect(await answer.json()).toEqual(refusal("bad-request"));
    }
  });

  test("PERM-9: every answer asks search engines not to list it", async ({ context }) => {
    const { request } = context;
    const paths = ["/", "/dice-tray", "/dice-rules", "/no-such-page"];
    const answers = [
      await request.get("/"),
      await send(request, "/api/roll", { dice: 1 }),
      await enter(request, "wrong-password-here"),
      await enter(request, sitePassword),
    ];
    for (const path of paths) answers.push(await request.get(path));
    answers.push(await send(request, "/api/roll", { dice: 0 }));
    for (const answer of answers) {
      expect(answer.headers()["x-robots-tag"], answer.url()).toContain("noindex");
    }
  });
});

test("PERM-3, PERM-4, PERM-91: every address shows the same page, also one that does not exist", async ({
  page,
}) => {
  const seen: unknown[] = [];
  for (const path of [
    "/",
    "/dice-tray",
    "/dice-rules",
    "/no-such-page",
    "/invite/x",
    "/privacy-2",
    "/privacy/x",
    "/contact/x",
    "/api/health/x",
    "/api/daily-job-2",
    "/api/roll",
  ]) {
    const response = await page.goto(path);
    await expect(heading(page, "V5 Table")).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(path);
    expect(await page.content()).not.toMatch(/Homebrew dice|Skulls subtract/i);
    seen.push({
      status: response?.status(),
      title: await page.title(),
      text: await page.locator("body").innerText(),
    });
  }
  for (const page of seen) expect(page).toEqual(seen[0]);
});

test("PERM-4, PERM-A20: the page says what it asks for, and does not look like the login", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText(/course project/i)).toBeVisible();
  await expect(page.getByText(/not the password of an account/i)).toBeVisible();
  await expect(page.getByText(/log in/i)).toHaveCount(0);
  await expect(goOn(page)).toBeVisible();
});

test("PERM-5: after the right password the address that was opened shows", async ({ page }) => {
  await page.goto("/dice-tray?from=a-friend", { waitUntil: "networkidle" });
  await field(page).fill(sitePassword);
  await field(page).press("Enter");
  await expect(heading(page, "Dice tray")).toBeVisible();
  expect(page.url()).toBe(`${origin}/dice-tray?from=a-friend`);
  await page.goto("/dice-rules");
  await expect(heading(page, "Dice rules")).toBeVisible();
});

test("PERM-5: the page of the password itself leads on to the front page, never to another site", async ({
  context,
  page,
}) => {
  await openSite(context);
  for (const path of ["/site-password", "/site-password?next=https://example.com"]) {
    await page.goto(path);
    await expect(page).toHaveURL(`${origin}/`);
  }
});

test("PERM-5, DATA-63: one cookie for 30 days, and the site sets no other", async ({
  context,
  page,
}) => {
  await openSite(context);
  for (const path of ["/", "/dice-tray", "/dice-rules"]) await page.goto(path);
  const cookies = await context.cookies();
  expect(cookies).toHaveLength(1);
  expect(cookies[0]).toMatchObject({
    name: "v5-site",
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
  });
  const days = ((cookies[0]?.expires ?? 0) - Date.now() / 1000) / (24 * 60 * 60);
  expect(days).toBeGreaterThan(29.9);
  expect(days).toBeLessThan(30.1);
});

test("ARCH-33, ARCH-73: a wrong password is said at the field, and stays there with the focus", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await field(page).fill("wrong-password-here");
  const answer = page.waitForResponse("**/api/site-password");
  await field(page).press("Enter");
  const { message } = await (await answer).json();
  await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
  await expect(field(page)).toHaveAttribute("aria-invalid", "true");
  await expect(field(page)).toHaveAccessibleDescription(new RegExp(RegExp.escape(message)));
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue("wrong-password-here");
});

test("PERM-6, ARCH-55: the page says how long to wait", async ({ page }) => {
  const message = "Too many wrong tries. Wait 14 minutes.";
  await page.route("**/api/site-password", (route) =>
    route.fulfill({ status: 429, json: { code: "too-many-tries", message, waitSeconds: 840 } }),
  );
  await page.goto("/", { waitUntil: "networkidle" });
  await field(page).fill(sitePassword);
  await goOn(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "14 minutes" })).toBeVisible();
});

test('ARCH-72: "Show" shows what was typed', async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const typed = field(page);
  await expect(typed).toHaveAttribute("type", "password");
  await typed.fill("something");
  await page.getByRole("button", { name: "Show" }).click();
  await expect(typed).toHaveAttribute("type", "text");
  await expect(typed).toHaveValue("something");
});

test("PERM-3, PERM-5: Back to a page that asked for the password shows that page", async ({
  page,
}) => {
  await page.goto("/dice-rules");
  await expect(field(page)).toBeVisible();
  await page.goto("/", { waitUntil: "networkidle" });
  await field(page).fill(sitePassword);
  await goOn(page).click();
  await expect(page.getByRole("link", { name: "Dice tray" }).first()).toBeVisible();
  await page.goBack();
  await expect(heading(page, "Dice rules")).toBeVisible();
  await expect(field(page)).toHaveCount(0);
});

/** What the browser does when Back brings a page from its memory. Tells later whether it loaded again. */
async function comeBack(page: Page) {
  await page.evaluate(() => {
    document.documentElement.dataset.same = "yes";
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  return page.locator("html[data-same]");
}

test("PERM-5: a page of the password from the memory of the browser loads again at once", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(await comeBack(page)).toHaveCount(0);
  await expect(field(page)).toBeVisible();
});

test("PERM-5, ARCH-33, ARCH-35: offline it stays with what was typed, and loads again once it is back", async ({
  context,
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await field(page).fill("something");
  // Without Back, a connection that comes and goes takes nothing away.
  await context.setOffline(true);
  await context.setOffline(false);
  await page.waitForTimeout(500); // A page that leaves needs a moment.
  await expect(field(page)).toHaveValue("something");
  await context.setOffline(true);
  const samePage = await comeBack(page);
  await page.waitForTimeout(500);
  await expect(samePage).toHaveCount(1);
  await expect(field(page)).toHaveValue("something");
  await context.setOffline(false);
  await expect(samePage).toHaveCount(0);
  await expect(field(page)).toBeVisible();
});

test("ARCH-35, ARCH-78: offline, the page of the password says so, and Go on is off", async ({
  context,
  page,
}) => {
  let sent = 0;
  await page.route("**/api/site-password", async (route) => {
    sent++;
    await route.abort();
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await field(page).fill(sitePassword);
  await expect(page.getByText("You are offline")).toHaveCount(0);
  await context.setOffline(true);
  await expect(page.getByText("You are offline").first()).toBeVisible();
  await expect(goOn(page)).toHaveAttribute("aria-disabled", "true");
  await expect(goOn(page)).toHaveAccessibleDescription(/offline|connection/i);
  await goOn(page).press("Enter");
  await field(page).press("Enter");
  await expect(field(page)).toHaveValue(sitePassword);
  expect(sent).toBe(0);
  await context.setOffline(false);
  await expect(goOn(page)).not.toHaveAttribute("aria-disabled", "true");
  await expect(page.getByText("You are offline")).toHaveCount(0);
});

test("ARCH-30, ARCH-33: after 10 seconds the page of the password says that it still waits", async ({
  page,
}) => {
  await page.route("**/api/site-password", () => {}); // No answer.
  await page.clock.install();
  await page.goto("/", { waitUntil: "networkidle" });
  await field(page).fill(sitePassword);
  await goOn(page).click();
  await page.clock.runFor(8_000);
  await expect(page.getByText(/still wait/i)).toHaveCount(0);
  await page.clock.runFor(3_000);
  await expect(page.getByText(/still wait/i).first()).toBeVisible();
  await expect(field(page)).toHaveValue(sitePassword);
});
