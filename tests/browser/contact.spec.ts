import { randomUUID } from "node:crypto";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import {
  appLog,
  contactForm,
  expect,
  hiddenSettings,
  jobSecret,
  openSite,
  origin,
  originWithoutDatabase,
  sentMails,
  test,
} from "./open-site";

type Typed = { id: string; topic: string; text: string; email: string };
/** A message with a text of its own, so that a test finds its mail again. */
const typed = (more: Partial<Typed> = {}): Typed => {
  const id = randomUUID();
  return { id, topic: "question", text: `Invented question ${id}`, email: "", ...more };
};
const send = (request: APIRequestContext, data: unknown, at = origin) =>
  request.post(`${at}/api/contact`, { headers: { origin: at }, data });
const refusal = (code: string) => ({ code, message: expect.stringMatching(/\w/) });

const runJob = (request: APIRequestContext, authorization?: string, at = origin) =>
  request.get(`${at}/api/daily-job`, { headers: authorization ? { authorization } : {} });
const mailsWith = (text: string) => sentMails().filter((mail) => mail.text.includes(text));
/** Runs the daily job until the mail with this text is out. A job of another test may hold it. */
async function mailWith(request: APIRequestContext, text: string) {
  await expect
    .poll(async () => {
      expect((await runJob(request, `Bearer ${jobSecret}`)).status()).toBe(200);
      return mailsWith(text).length;
    })
    .toBe(1);
  return mailsWith(text)[0];
}

// These send requests without a page, so one browser is enough.
test.describe("requests", () => {
  test.skip(({ browserName }) => browserName !== "chromium");

  test("PERM-4, PERM-A2, PERM-94: a message is taken with and without the site password", async ({
    context,
  }) => {
    for (const _ of ["closed", "open"]) {
      const answer = await send(context.request, typed());
      expect(answer.status()).toBe(200);
      expect(await answer.json()).toEqual({ ok: true });
      await openSite(context);
    }
  });

  test("DATA-83, CHAR-77, ARCH-61: a message is stored, cleaned by the server, and goes out as one mail", async ({
    request,
  }) => {
    const id = randomUUID();
    const message = typed({
      id,
      topic: "data",
      text: ` 𝕸𝖆𝖗𝖆\u202e ${id} `,
      email: "m@example.com",
    });
    for (let n = 0; n < 2; n++) expect((await send(request, message)).status()).toBe(200);
    const mail = await mailWith(request, id);
    expect(mail?.subject).toContain("My personal data");
    expect(mail?.text).toContain(`Mara ${id}`);
    expect(mail?.text).toContain("m@example.com");
    await runJob(request, `Bearer ${jobSecret}`);
    expect(mailsWith(id)).toHaveLength(1);
  });

  test("PERM-A2, DATA-77, DATA-82, DATA-86, CHAR-78: the server checks every field itself", async ({
    request,
  }) => {
    for (const [wrong, sentence] of [
      [{ topic: "" }, "Choose what it is about."],
      [{ topic: "toString" }, "Choose what it is about."],
      [{ text: " \u200b " }, "Write a message first."],
      [{ topic: "data" }, "Write your email, so that we can answer."],
      [{ email: "mara" }, /\w/],
      [{ text: "x".repeat(5001) }, /\b1\b/],
      [{ text: "www.a.example ".repeat(6) }, /\b5\b/],
    ] as const) {
      const answer = await send(request, typed(wrong));
      expect(answer.status(), JSON.stringify(wrong).slice(0, 80)).toBe(400);
      const { code, message } = await answer.json();
      expect(code).toBe("incomplete");
      expect(message).toMatch(sentence);
    }
    // None of them counted (DATA-86).
    for (let n = 0; n < 5; n++) expect((await send(request, typed())).status()).toBe(200);
  });

  test("ARCH-32: a request of another shape is refused", async ({ request }) => {
    const { email: _, ...withoutEmail } = typed();
    for (const data of [
      withoutEmail,
      { ...typed(), username: "mara" },
      { ...typed(), text: 5 },
      { ...typed(), email: null },
      typed({ id: "1" }),
      [],
      "text",
    ]) {
      const answer = await send(request, data);
      expect(answer.status(), JSON.stringify(data)).toBe(400);
      expect(await answer.json()).toEqual(refusal("bad-request"));
    }
  });

  test("ARCH-55, DATA-86, ARCH-51: the sixth message in an hour waits, one sent again does not", async ({
    request,
  }) => {
    const first = typed();
    expect((await send(request, first)).status()).toBe(200);
    for (let n = 0; n < 4; n++) expect((await send(request, typed())).status()).toBe(200);
    const answer = await send(request, typed());
    expect(answer.status()).toBe(429);
    const { waitSeconds, ...rest } = await answer.json();
    expect(rest).toEqual({
      code: "too-many-messages",
      message: expect.stringMatching(/\d+ minutes?|an hour|1 hour/),
    });
    expect(waitSeconds).toBeGreaterThan(55 * 60);
    expect(waitSeconds).toBeLessThanOrEqual(60 * 60);
    expect(answer.headers()["retry-after"]).toBe(String(waitSeconds));
    expect((await send(request, first)).status()).toBe(200);
  });

  test("PERM-6, ARCH-92: a request of more than 256 KB is refused", async ({ request }) => {
    const answer = await send(request, typed({ text: "x".repeat(300_000) }));
    expect(answer.status()).toBe(400);
    expect(await answer.json()).toEqual(refusal("bad-request"));
  });

  test("ARCH-52: the same id with other content is refused", async ({ request }) => {
    const first = typed();
    await send(request, first);
    const answer = await send(request, { ...first, text: "Something else" });
    expect(answer.status()).toBe(409);
    expect(await answer.json()).toEqual(refusal("other-content"));
  });

  test("ARCH-11: a message from another site is refused", async ({ request }) => {
    for (const from of ["https://example.com", "null", undefined]) {
      const headers = from ? { origin: from } : undefined;
      const answer = await request.post("/api/contact", { headers, data: typed() });
      expect(answer.status(), String(from)).toBe(403);
      expect(await answer.json()).toEqual(refusal("wrong-origin"));
    }
  });

  test("DATA-83, ARCH-92, DATA-84: without a database the answer is that it was not sent", async ({
    request,
  }) => {
    const answer = await send(request, typed(), originWithoutDatabase);
    expect(answer.status()).toBe(503);
    const text = await answer.text();
    expect(JSON.parse(text)).toEqual(refusal("not-sent"));
    for (const hidden of hiddenSettings) expect(text).not.toContain(hidden);
  });

  test("ARCH-91, PERM-4: only the secret starts the daily job, with and without the site password", async ({
    context,
  }) => {
    const { request } = context;
    const message = typed();
    expect((await send(request, message)).status()).toBe(200);
    for (const _ of ["closed", "open"]) {
      for (const wrong of [
        undefined,
        "Bearer",
        "Bearer wrong",
        "Bearer undefined",
        "Bearer null",
        jobSecret,
        `Bearer ${jobSecret}x`,
        `Bearer ${jobSecret.slice(0, -1)}`,
      ]) {
        const answer = await runJob(request, wrong);
        expect(answer.status(), wrong).toBe(401);
        expect(await answer.json()).toEqual(refusal("wrong-secret"));
      }
      const right = await runJob(request, `Bearer ${jobSecret}`);
      expect(right.status()).toBe(200);
      expect(await right.json()).toEqual({ ok: true });
      await openSite(context);
    }
    await mailWith(request, message.text);
  });

  test("ARCH-91: a job that fails says so to the host", async ({ request }) => {
    const answer = await runJob(request, `Bearer ${jobSecret}`, originWithoutDatabase);
    expect(answer.status()).toBe(500);
    expect(await answer.json()).toEqual({ ok: false });
  });

  test("ARCH-91, DATA-61: the job writes a line with numbers only, and no log holds a message", async ({
    request,
  }) => {
    const email = `mara-${randomUUID()}@example.com`;
    const message = typed({ email });
    await send(request, message);
    await mailWith(request, message.id);
    await expect.poll(appLog).toMatch(/^Daily job:.*\d/m);
    const log = appLog();
    for (const hidden of [message.text, email, ...hiddenSettings])
      expect(log).not.toContain(hidden);
    for (const line of log.match(/^Daily job:.*$/gm) ?? []) expect(line).not.toMatch(/@|"/);
  });
});

/** Answers the messages one after the other. Returns what the page has sent. */
async function stubAnswers(page: Page, ...answers: ({ status: number; json: unknown } | "lost")[]) {
  const sent: Typed[] = [];
  await page.route("**/api/contact", async (route) => {
    const answer = answers[sent.length];
    sent.push(route.request().postDataJSON());
    if (answer === undefined || answer === "lost") await route.abort();
    else await route.fulfill(answer);
  });
  return sent;
}
const ok = { status: 200, json: { ok: true } };
const notSent = { status: 503, json: { code: "not-sent", message: "It was not sent." } };

async function fill(page: Page, { topic = "A question", text = "Invented question", email = "" }) {
  const form = contactForm(page);
  await form.topic.selectOption({ label: topic });
  await form.text.fill(text);
  await form.email.fill(email);
  return form;
}
const alert = (page: Page, words: string | RegExp) =>
  page.getByRole("alert").filter({ hasText: words });
async function expectWrong(field: Locator, words: string | RegExp) {
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription(
    typeof words === "string" ? new RegExp(RegExp.escape(words)) : words,
  );
}

test.describe("the form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });
  });

  test("DATA-82, DATA-77: topics and hints, and the email is asked for only where it is needed", async ({
    page,
  }) => {
    const { topic, text, email } = contactForm(page);
    expect(await topic.getByRole("option").allInnerTexts()).toEqual([
      "Choose one",
      "A question",
      "Something does not work",
      "Report a person or a text",
      "Remove a character I left behind",
      "My personal data",
    ]);
    await expect(text).toHaveAccessibleDescription(/Do not write a password here\./);
    await expect(email).toHaveAccessibleName("Your email, if you want an answer");
    await expect(email).toHaveAccessibleDescription(
      /Not needed\. We use it to answer you, and to check that the message is yours if you ask about it later\./,
    );
    await topic.selectOption({ label: "My personal data" });
    await expect(email).toHaveAccessibleName("Your email");
    await expect(email).toHaveAccessibleDescription(
      /We need it for this topic, to check that the data is yours and to answer you\./,
    );
    await topic.selectOption({ label: "A question" });
    await expect(email).toHaveAccessibleName("Your email, if you want an answer");
  });

  test("ARCH-73, ARCH-63, PERM-A2: errors stand at their fields, and the focus goes to the first", async ({
    page,
  }) => {
    const sent = await stubAnswers(page, ok);
    const { topic, text, email, send } = contactForm(page);
    await text.fill("  \n ");
    await send.click();
    await expectWrong(topic, "Choose what it is about.");
    await expectWrong(text, "Write a message first.");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
    await expect(topic).toBeFocused();

    await topic.selectOption({ label: "My personal data" });
    await send.click();
    await expect(text).toBeFocused();

    await text.fill("Invented request");
    await send.click();
    await expectWrong(email, "Write your email, so that we can answer.");
    await expect(email).toBeFocused();
    expect(sent).toEqual([]);

    await email.fill("mara@example.com");
    await send.click();
    await expect.poll(() => sent).toHaveLength(1);
    expect(sent[0]).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      topic: "data",
      text: "Invented request",
      email: "mara@example.com",
    });
  });

  test("CHAR-78, DATA-82: a text that is too long is not cut, and the page says how much to remove", async ({
    page,
  }) => {
    const sent = await stubAnswers(page, ok);
    const long = "x".repeat(5012);
    const { text, send } = await fill(page, { text: long });
    await expect(text).toHaveValue(long);
    await send.click();
    await expectWrong(text, /\b12\b/);
    await expect(text).toHaveValue(long);
    expect(sent).toEqual([]);
  });

  test("DATA-83, ARCH-73: once it is stored, the page says so and the form is gone", async ({
    page,
    request,
  }) => {
    const words = `Invented question ${randomUUID()}`;
    const { text, send } = await fill(page, { text: words });
    await send.click(); // A real message, no stub.
    await expect(
      page.getByRole("status").filter({
        hasText: "Your message was sent. If you left an email, the answer goes there.",
      }),
    ).toBeVisible();
    await expect(text).toHaveCount(0);
    await expect(send).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Go to the front page" })).toHaveAttribute(
      "href",
      "/",
    );
    await mailWith(request, words);
  });

  test("DATA-83, ARCH-33, ARCH-50, ARCH-51: not sent: everything stays, and sending again uses the same id", async ({
    page,
  }) => {
    const sent = await stubAnswers(page, notSent, notSent, notSent);
    const typedText = { topic: "Something does not work", text: "First", email: "m@example.com" };
    const { topic, text, email, send } = await fill(page, typedText);
    await send.click();
    await expect(
      alert(page, "Your message was not sent. It is still here. Try again."),
    ).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "was sent" })).toHaveCount(0);
    await expect(topic).toHaveValue("broken");
    await expect(text).toHaveValue("First");
    await expect(email).toHaveValue("m@example.com");

    await send.click();
    await expect.poll(() => sent).toHaveLength(2);
    expect(sent[1]).toEqual(sent[0]);

    // Something else is a new intention (ARCH-52).
    await expect(send).not.toHaveAttribute("aria-disabled", "true");
    await text.fill("Second");
    await send.click();
    await expect.poll(() => sent).toHaveLength(3);
    expect(sent[2]).toMatchObject({ text: "Second" });
    expect(sent[2]?.id).not.toBe(sent[0]?.id);
  });

  test("ARCH-30, ARCH-51: after a lost answer the page says that sending again counts only once", async ({
    page,
  }) => {
    const sent = await stubAnswers(page, "lost", ok);
    const { text, send } = await fill(page, {});
    await send.click();
    await expect(alert(page, /no answer/i).filter({ hasText: /once/i })).toBeVisible();
    await expect(text).toHaveValue("Invented question");
    expect(sent).toHaveLength(1); // Never again by itself.
    await send.click();
    await expect(page.getByRole("status").filter({ hasText: "was sent" })).toBeVisible();
    expect(sent[1]).toEqual(sent[0]);
  });

  test("ARCH-32, ARCH-33, ARCH-55: any other refusal is said in a sentence, and the text stays", async ({
    page,
  }) => {
    const message = "Too many messages. Wait 42 minutes.";
    await stubAnswers(
      page,
      { status: 429, json: { code: "too-many-messages", message, waitSeconds: 2520 } },
      { status: 500, json: { code: "unexpected", message: "Something went wrong." } },
    );
    const { text, send } = await fill(page, {});
    await send.click();
    await expect(alert(page, "42 minutes")).toBeVisible();
    await expect(text).toHaveValue("Invented question");
    await send.click();
    await expect(alert(page, "42 minutes")).toHaveCount(0);
    await expect(alert(page, /\w/).first()).toBeVisible();
    await expect(text).toHaveValue("Invented question");
  });

  test("ARCH-35, ARCH-78: offline, the button is off and says why, and the text stays", async ({
    context,
    page,
  }) => {
    const sent = await stubAnswers(page, ok);
    const { text, send } = await fill(page, {});
    await context.setOffline(true);
    await expect(send).toHaveAttribute("aria-disabled", "true");
    await expect(send).toHaveAccessibleDescription(/offline/i);
    await send.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    expect(sent).toEqual([]);
    await expect(text).toHaveValue("Invented question");
    await context.setOffline(false);
    await expect(send).not.toHaveAttribute("aria-disabled", "true");
  });

  test("ARCH-30, ARCH-51: after 10 seconds without an answer the page says that it still waits", async ({
    page,
  }) => {
    const sent: Typed[] = [];
    await page.route("**/api/contact", (route) => {
      sent.push(route.request().postDataJSON()); // And no answer.
    });
    await page.clock.install();
    await page.reload({ waitUntil: "networkidle" });
    const { text, send } = await fill(page, {});
    const slow = page.getByText(/still wait/i);
    await send.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => sent).toHaveLength(1);
    await page.keyboard.press("Enter"); // A second press sends nothing.
    await page.clock.runFor(8_000);
    await expect(slow).toHaveCount(0);
    await page.clock.runFor(3_000);
    await expect(slow).toBeVisible();
    await expect(text).toHaveValue("Invented question");
    expect(sent).toHaveLength(1);
    // Now it can be sent again, and the answer to that one counts.
    await page.unroute("**/api/contact");
    const again = await stubAnswers(page, ok);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: "was sent" })).toBeVisible();
    expect(again).toEqual(sent);
  });
});

test("ARCH-30, ARCH-51: a second try that fails does not take back that the message was sent", async ({
  page,
}) => {
  const waiting: (() => Promise<void>)[] = [];
  await page.route("**/api/contact", (route) => {
    const answer = waiting.length === 0 ? ok : notSent;
    waiting.push(() => route.fulfill(answer));
  });
  await page.clock.install();
  await page.goto("/contact", { waitUntil: "networkidle" });
  const { send } = await fill(page, {});
  await send.click();
  await expect.poll(() => waiting.length).toBe(1);
  await page.clock.runFor(11_000);
  await send.click();
  await expect.poll(() => waiting.length).toBe(2);
  const sent = page.getByRole("status").filter({ hasText: "was sent" });
  await waiting[0]?.();
  await expect(sent).toBeVisible();
  await waiting[1]?.();
  await page.waitForTimeout(300);
  await expect(sent).toBeVisible();
  await expect(alert(page, /\w/)).toHaveCount(0);
});

test("ARCH-92, ARCH-33: without a database the form says that the message was not sent, and keeps it", async ({
  page,
}) => {
  await page.goto(`${originWithoutDatabase}/contact`, { waitUntil: "networkidle" });
  const { text, send } = await fill(page, {});
  await send.click();
  await expect(
    alert(page, "Your message was not sent. It is still here. Try again."),
  ).toBeVisible();
  await expect(text).toHaveValue("Invented question");
});
