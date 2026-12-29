import { expect, test } from "vitest";
import { readSettings } from "@/server/settings";

// Invented values.
const full = {
  SITE_PASSWORD: "invented-password",
  SITE_PASSWORD_SECRET: "a".repeat(32),
  DATABASE_URL: "postgresql://localhost/invented",
  COUNTER_SECRET: "b".repeat(32),
  BREVO_API_KEY: "invented-key",
  MAIL_FROM: "app@example.com",
  CONTACT_TO: "owner@example.com",
  CRON_SECRET: "j".repeat(32),
};
const mail = { apiKey: full.BREVO_API_KEY, from: full.MAIL_FROM, to: full.CONTACT_TO };
const required = Object.keys(full) as (keyof typeof full)[];

function messageOf(env: Record<string, string | undefined>): string {
  try {
    readSettings(env);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return "it started";
}

test("ARCH-10: complete settings are read", () => {
  const read = {
    site: { password: full.SITE_PASSWORD, secret: full.SITE_PASSWORD_SECRET },
    database: { url: full.DATABASE_URL, counterSecret: full.COUNTER_SECRET },
    addressHeader: null,
    mail,
    jobSecret: full.CRON_SECRET,
  };
  expect(readSettings(full)).toEqual(read);
  expect(readSettings({ ...full, ADDRESS_HEADER: "x-address" })).toEqual({
    ...read,
    addressHeader: "x-address",
  });
});

test.each(required)("ARCH-10, PERM-8: without %s the app does not start", (name) => {
  for (const value of [undefined, ""]) {
    const message = messageOf({ ...full, [name]: value });
    expect(message).toMatch(new RegExp(`\\b${name}\\b`));
    for (const secret of Object.values(full)) expect(message).not.toContain(secret);
  }
});

test.each([
  ["SITE_PASSWORD", 16],
  ["SITE_PASSWORD_SECRET", 32],
  ["COUNTER_SECRET", 32],
  ["CRON_SECRET", 32],
] as const)("PERM-7, ARCH-10: %s below %i characters counts as missing", (name, length) => {
  const short = "z".repeat(length - 1);
  const message = messageOf({ ...full, [name]: short });
  expect(message).toMatch(new RegExp(`\\b${name}\\b`));
  expect(message).not.toContain(short);
  expect(() => readSettings({ ...full, [name]: `${short}z` })).not.toThrow();
});

test("PERM-8: a setting of its own switches the password off, and then nothing is required", () => {
  expect(readSettings({ SITE_PASSWORD_OFF: "true" })).toEqual({
    site: null,
    database: null,
    addressHeader: null,
    mail: null,
    jobSecret: null,
  });
  expect(readSettings({ ...full, SITE_PASSWORD_OFF: "true" }).site).toBeNull();
});

test("PERM-8: any other value of that setting leaves the password on", () => {
  for (const value of ["", "false", "0", "no"]) {
    expect(messageOf({ SITE_PASSWORD_OFF: value })).toMatch(/\bSITE_PASSWORD\b/);
    expect(readSettings({ ...full, SITE_PASSWORD_OFF: value }).site).not.toBeNull();
  }
});

test("ARCH-10: a database needs the secret for its counters, also without the password", () => {
  const env = { SITE_PASSWORD_OFF: "true", DATABASE_URL: full.DATABASE_URL };
  expect(messageOf(env)).toContain("COUNTER_SECRET");
  expect(readSettings({ ...env, COUNTER_SECRET: full.COUNTER_SECRET }).database).toEqual({
    url: full.DATABASE_URL,
    counterSecret: full.COUNTER_SECRET,
  });
});

test("ARCH-8, ARCH-10: a local list replaces the mail service, and wins over it", () => {
  const { BREVO_API_KEY, MAIL_FROM, CONTACT_TO, ...rest } = full;
  const file = { MAIL_FILE: "mails.jsonl" };
  expect(readSettings({ ...rest, ...file }).mail).toEqual({ file: "mails.jsonl" });
  expect(readSettings({ ...full, ...file }).mail).toEqual({ file: "mails.jsonl" });
  expect(readSettings({ ...file, SITE_PASSWORD_OFF: "true" }).mail).toEqual({
    file: "mails.jsonl",
  });
});

test("ARCH-10: also without the password, half a mail service is a mistake", () => {
  const service = {
    BREVO_API_KEY: full.BREVO_API_KEY,
    MAIL_FROM: full.MAIL_FROM,
    CONTACT_TO: full.CONTACT_TO,
  };
  const off = { SITE_PASSWORD_OFF: "true" };
  expect(readSettings({ ...service, ...off }).mail).toEqual(mail);
  for (const name of Object.keys(service)) {
    const message = messageOf({ ...service, ...off, [name]: undefined });
    expect(message).toMatch(new RegExp(`\\b${name}\\b`));
    for (const value of Object.values(service)) expect(message).not.toContain(value);
  }
});
