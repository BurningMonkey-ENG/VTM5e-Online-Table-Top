import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { withTries } from "@/database/tries";
import type { Mail } from "@/mail/mail";
import { runDailyJob } from "@/server/daily-job";
import { startLocalPostgres } from "./local-postgres";

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let pool: Pool;

beforeAll(async () => {
  postgres = await startLocalPostgres();
  pool = new Pool(postgres.connection);
  await migrate(drizzle(pool), { migrationsFolder: "src/database/migrations" });
}, 60_000);

afterAll(async () => {
  await pool?.end();
  await postgres?.stop();
});

beforeEach(async () => {
  await pool.query("truncate counter, contact_message");
});

const now = new Date("2026-12-29T03:00:00Z");
const hours = (count: number) => new Date(now.getTime() + count * 3_600_000);

type Row = {
  topic: string;
  text: string;
  email: string | null;
  sent: Date;
  forwarded: Date | null;
};
async function store(row: Partial<Row & { keep: boolean }> = {}) {
  const id = randomUUID();
  await pool.query(
    "insert into contact_message (id, topic, text, email, sent_at, forwarded_at, keep) values ($1, $2, $3, $4, $5, $6, $7)",
    [
      id,
      row.topic ?? "question",
      row.text ?? "Invented question",
      row.email ?? null,
      row.sent ?? hours(-5),
      row.forwarded ?? null,
      row.keep ?? false,
    ],
  );
  return id;
}
const stored = async () =>
  (await pool.query("select id, forwarded_at from contact_message order by sent_at")).rows;
const nothing = { counters: 0, messages: 0, forwarded: 0, waiting: 0 };

/** A mail service that notes what it takes, and refuses texts with "refuse". */
function mailbox() {
  const mails: Mail[] = [];
  const sendMail = async (mail: Mail) => {
    if (mail.text.includes("refuse")) throw new Error("not taken");
    mails.push(mail);
  };
  return { mails, sendMail };
}

test("DATA-47, DATA-44: counters whose time is over are deleted, the others stay", async () => {
  const old = hours(-48);
  await withTries(pool, "over", old, ({ add }) => add(hours(-47)));
  await withTries(pool, "running", old, ({ add }) => add(hours(1)));
  const { sendMail } = mailbox();
  expect(await runDailyJob({ pool, sendMail, now })).toEqual({ ...nothing, counters: 1 });
  expect((await pool.query("select * from counter")).rowCount).toBe(1);
});

test("DATA-43, DATA-47: messages are deleted after 6 months, except those that must stay longer", async () => {
  const over = new Date("2026-06-27T03:00:00Z");
  const notYet = new Date("2026-06-30T03:00:00Z");
  await store({ sent: over, forwarded: over });
  const kept = await store({ sent: over, forwarded: over, keep: true });
  const young = await store({ sent: notYet, forwarded: notYet });
  const { sendMail } = mailbox();
  expect(await runDailyJob({ pool, sendMail, now })).toEqual({ ...nothing, messages: 1 });
  expect((await stored()).map((row) => row.id)).toEqual([kept, young]);
});

test("DATA-83: a waiting message goes out once, with topic, day, text and email", async () => {
  await store({
    topic: "data",
    text: "Mara\nليلى 🦇",
    email: "mara@example.com",
    sent: new Date("2026-12-28T12:00:00Z"),
  });
  const { mails, sendMail } = mailbox();
  expect(await runDailyJob({ pool, sendMail, now })).toEqual({ ...nothing, forwarded: 1 });
  expect(mails).toHaveLength(1);
  const { subject = "", text = "" } = mails[0] ?? {};
  expect(subject).toContain("My personal data");
  expect(subject).not.toMatch(/Mara|@|\d{2}/);
  for (const part of ["My personal data", "Mara\nليلى 🦇", "mara@example.com"]) {
    expect(text).toContain(part);
  }
  expect(text).toMatch(/28 Dec(ember)? 2026|2026-12-28/);

  expect((await stored())[0].forwarded_at).toEqual(now);
  expect(await runDailyJob({ pool, sendMail, now: hours(24) })).toEqual(nothing);
  expect(mails).toHaveLength(1);
});

test("DATA-83: a mail that fails stops no other, and is tried again the next day", async () => {
  await store({ text: "first" });
  const failing = await store({ text: "refuse this", sent: hours(-4) });
  await store({ text: "last", sent: hours(-3) });
  const { mails, sendMail } = mailbox();
  expect(await runDailyJob({ pool, sendMail, now })).toEqual({
    ...nothing,
    forwarded: 2,
    waiting: 1,
  });
  const waiting = (await stored()).filter((row) => row.forwarded_at === null);
  expect(waiting.map((row) => row.id)).toEqual([failing]);

  mails.length = 0;
  const works = async (mail: Mail) => void mails.push(mail);
  expect(await runDailyJob({ pool, sendMail: works, now: hours(24) })).toEqual({
    ...nothing,
    forwarded: 1,
  });
  expect(mails.map((mail) => mail.text)).toEqual([expect.stringContaining("refuse this")]);
});

test("DATA-83: 100 mails that always fail do not hold up a newer one for good", async () => {
  for (let n = 0; n < 100; n++) await store({ text: "refuse this" });
  await store({ text: "newer", sent: hours(-1) });
  const { mails, sendMail } = mailbox();
  // Each run leaves out one of the 101 by chance.
  for (let day = 0; day < 10 && mails.length === 0; day++)
    await runDailyJob({ pool, sendMail, now });
  expect(mails.map((mail) => mail.text)).toEqual([expect.stringContaining("newer")]);
}, 20_000);

test("DATA-83: a message counts as forwarded only after its mail was taken", async () => {
  await store();
  const during: unknown[] = [];
  const sendMail = async () => void during.push(...(await stored()));
  await runDailyJob({ pool, sendMail, now });
  expect(during).toMatchObject([{ forwarded_at: null }]);
});

test("ARCH-91: it deletes first and sends afterwards", async () => {
  const over = new Date("2026-01-01T00:00:00Z");
  await store({ sent: over, forwarded: over });
  await withTries(pool, "over", hours(-48), ({ add }) => add(hours(-47)));
  const waiting = await store();
  const during: unknown[] = [];
  const sendMail = async () => {
    during.push((await stored()).map((row) => row.id));
    during.push((await pool.query("select * from counter")).rowCount);
    throw new Error("the mail service is down");
  };
  expect(await runDailyJob({ pool, sendMail, now })).toEqual({
    counters: 1,
    messages: 1,
    forwarded: 0,
    waiting: 1,
  });
  expect(during).toEqual([[waiting], 0]);
});

test("ARCH-91: two runs at once send no message twice", async () => {
  for (const text of ["one", "two", "three"]) await store({ text });
  const mails: string[] = [];
  const sendMail = async (mail: Mail) => {
    await sleep(100);
    mails.push(mail.text);
  };
  await Promise.all([1, 2, 3].map(() => runDailyJob({ pool, sendMail, now })));
  expect(mails).toHaveLength(3);
  expect(new Set(mails).size).toBe(3);
  expect((await stored()).every((row) => row.forwarded_at !== null)).toBe(true);
}, 20_000);

test("ARCH-8, ARCH-91: without a mail service it still deletes, and the messages wait", async () => {
  await withTries(pool, "over", hours(-48), ({ add }) => add(hours(-47)));
  await store();
  expect(await runDailyJob({ pool, sendMail: null, now })).toEqual({
    ...nothing,
    counters: 1,
    waiting: 1,
  });
  expect(await stored()).toMatchObject([{ forwarded_at: null }]);
});

test("ARCH-91: without a database the job fails instead of saying that it ran", async () => {
  const broken = new Pool({ host: "127.0.0.1", port: 1 });
  const { sendMail } = mailbox();
  await expect(runDailyJob({ pool: broken, sendMail, now })).rejects.toThrow();
  await broken.end();
});
