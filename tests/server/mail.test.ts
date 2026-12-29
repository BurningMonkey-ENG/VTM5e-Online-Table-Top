import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { brevo } from "@/mail/brevo";
import { mailFile } from "@/mail/file";

// Invented values.
const settings = { apiKey: "invented-key-123", from: "app@example.com", to: "owner@example.com" };
const mail = { subject: "A question", text: "Mara\nليلى 🦇" };

afterEach(() => vi.restoreAllMocks());
const answerWith = (answer: () => Promise<Response>) =>
  vi.spyOn(globalThis, "fetch").mockImplementation(answer);

test("DATA-83: a mail goes to the mail service, from the app to the person who runs the site", async () => {
  const fetch = answerWith(async () => Response.json({ messageId: "1" }, { status: 201 }));
  await brevo(settings)(mail);
  expect(fetch).toHaveBeenCalledTimes(1);
  const [url, options] = fetch.mock.calls[0] ?? [];
  expect(String(url)).toBe("https://api.brevo.com/v3/smtp/email");
  expect(options?.method).toBe("POST");
  expect(new Headers(options?.headers).get("api-key")).toBe(settings.apiKey);
  expect(JSON.parse(String(options?.body))).toEqual({
    sender: { name: "V5 Table", email: settings.from },
    to: [{ email: settings.to }],
    subject: mail.subject,
    textContent: mail.text,
  });
});

test.each([400, 401, 429, 500])(
  "DATA-83, DATA-84, DATA-61: the answer %i is a failure that names nothing but the number",
  async (status) => {
    const secrets = [settings.apiKey, settings.from, settings.to];
    answerWith(async () => Response.json({ message: `refused: ${secrets.join()}` }, { status }));
    const error: Error = await brevo(settings)(mail).then(
      () => new Error("it did not fail"),
      (thrown) => thrown,
    );
    expect(error.message).toContain(String(status));
    const all = `${error.message} ${String(error.cause)} ${JSON.stringify(error)}`;
    for (const hidden of [...secrets, "refused", "Mara"]) expect(all).not.toContain(hidden);
  },
);

test("DATA-83: a mail service that cannot be reached is a failure", async () => {
  answerWith(async () => {
    throw new TypeError("fetch failed");
  });
  await expect(brevo(settings)(mail)).rejects.toThrow();
  vi.restoreAllMocks(); // The real one names a key that no header can hold.
  const error = await brevo({ ...settings, apiKey: "invented\nkey" })(mail).catch(String);
  expect(error).not.toMatch(/invented|key/);
});

test("ARCH-8: on one's own computer the mails appear in a local list", async () => {
  const fetch = answerWith(async () => Response.json({}));
  const folder = mkdtempSync(join(tmpdir(), "v5-table-mails-"));
  try {
    const path = join(folder, "mails.jsonl");
    const send = mailFile(path);
    await send(mail);
    await send({ ...mail, subject: "My personal data" });
    const lines = readFileSync(path, "utf8").trimEnd().split("\n");
    expect(lines.map((line) => JSON.parse(line))).toEqual([
      mail,
      { ...mail, subject: "My personal data" },
    ]);
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("ARCH-7: only the folder for mail knows how the mail service works", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) =>
    /\.tsx?$/.test(file),
  );
  const saying = (words: RegExp) =>
    files.filter((file) => words.test(readFileSync(join("src", file), "utf8")));
  expect(saying(/api\.brevo\.com/)).toEqual([join("mail", "brevo.ts")]);
  const pure = saying(/brevo|neon|vercel/i).filter((file) =>
    /^(dice|components|text\.ts|contact\.ts)/.test(file),
  );
  expect(pure).toEqual([]);
});
