import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";
import type { Message } from "@/contact";
import { openPool } from "@/database/pool";
import { takeMessage } from "@/server/contact";
import type { Counters } from "@/server/counters";
import { startLocalPostgres } from "./local-postgres";

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let counters: Counters;

beforeAll(async () => {
  postgres = await startLocalPostgres();
  counters = { pool: new Pool(postgres.connection), secret: "c".repeat(32) };
  await migrate(drizzle(counters.pool), { migrationsFolder: "src/database/migrations" });
}, 60_000);

afterAll(async () => {
  await counters?.pool.end();
  await postgres?.stop();
});

const minutes = (count: number) => new Date(Date.parse("2026-12-28T20:00:00Z") + count * 60_000);
const message: Message = { topic: "question", text: "Invented question", email: null };
const sent = { kind: "sent" };
const otherContent = { kind: "other-content" };
const mustWait = { kind: "wait", seconds: expect.any(Number) };

const send = (address: string, more: Partial<Parameters<typeof takeMessage>[0]> = {}) =>
  takeMessage({ counters, address, id: randomUUID(), message, now: minutes(0), ...more });
const several = async (times: number, address: string, now = minutes(0)) => {
  const answers: unknown[] = [];
  for (let n = 0; n < times; n++) answers.push(await send(address, { now }));
  return answers;
};
const stored = async (id: string) =>
  (await counters.pool.query("select * from contact_message where id = $1", [id])).rows;

test("DATA-17, DATA-83: a message that was sent is stored, with nothing about who sent it", async () => {
  const id = randomUUID();
  const full: Message = { topic: "data", text: "Mara\nليلى 🦇", email: "mara@example.com" };
  expect(await send("192.0.2.1", { id, message: full, now: minutes(3) })).toEqual(sent);
  expect(await stored(id)).toEqual([
    { id, ...full, sent_at: minutes(3), forwarded_at: null, keep: false },
  ]);
});

test("DATA-86, ARCH-55: 5 messages in any hour, then the address waits as long as the answer says", async () => {
  expect(await several(1, "192.0.2.2", minutes(0))).toEqual([sent]);
  expect(await several(4, "192.0.2.2", minutes(30))).toEqual(new Array(4).fill(sent));
  const id = randomUUID();
  expect(await send("192.0.2.2", { id, now: minutes(40) })).toEqual({
    kind: "wait",
    seconds: 1200,
  });
  expect(await stored(id)).toEqual([]);
  expect(await send("192.0.2.2", { id, now: minutes(60) })).toEqual(sent);
  expect(await send("192.0.2.2", { now: minutes(61) })).toEqual(mustWait);
  expect(await send("192.0.2.3", { now: minutes(61) })).toEqual(sent);
});

test("DATA-86, ARCH-55: messages at the same moment all count", async () => {
  const answers = await Promise.all(Array.from({ length: 20 }, () => send("192.0.2.4")));
  expect(answers.filter((answer) => answer.kind === "sent")).toHaveLength(5);
  for (const answer of answers) if (answer.kind !== "sent") expect(answer).toEqual(mustWait);
});

test("ARCH-50, ARCH-51, DATA-86: the same id counts once, also at the same moment and at the limit", async () => {
  const id = randomUUID();
  const answers = await Promise.all(Array.from({ length: 10 }, () => send("192.0.2.5", { id })));
  expect(answers).toEqual(new Array(10).fill(sent));
  expect(await stored(id)).toHaveLength(1);
  expect(await several(5, "192.0.2.5")).toEqual([sent, sent, sent, sent, mustWait]);
  expect(await send("192.0.2.5", { id, now: minutes(1) })).toEqual(sent);
  expect(await stored(id)).toMatchObject([{ sent_at: minutes(0) }]);
});

test("ARCH-52, DATA-86: the same id with other content is refused, changes nothing and does not count", async () => {
  const id = randomUUID();
  await send("192.0.2.6", { id });
  for (const other of [
    { text: "Something else" },
    { topic: "broken" },
    { email: "mara@example.com" },
  ] as const) {
    const answer = await send("192.0.2.6", { id, message: { ...message, ...other } });
    expect(answer).toEqual(otherContent);
  }
  expect(await stored(id)).toMatchObject([message]);
  expect(await several(5, "192.0.2.6")).toEqual([sent, sent, sent, sent, mustWait]);
});

test("ARCH-51, ARCH-52: of two contents with one id at the same moment, one is sent", async () => {
  const id = randomUUID();
  const other = { ...message, text: "Something else" };
  const answers = await Promise.all([
    send("192.0.2.7", { id }),
    send("192.0.2.7", { id, message: other }),
  ]);
  expect(answers).toContainEqual(sent);
  expect(answers).toContainEqual(otherContent);
  expect(await stored(id)).toHaveLength(1);
});

test("DATA-83, ARCH-92: without a database the message is not called sent", async () => {
  const pool = new Pool({ host: "127.0.0.1", port: 1 });
  expect(await send("192.0.2.8", { counters: { ...counters, pool } })).toEqual({
    kind: "not-stored",
  });
  await pool.end();
});

test("DATA-83, DATA-86: a message that could not be stored does not count, and can be sent again", async () => {
  const { user, password, host, port, database } = postgres.connection;
  const pool = openPool(`postgresql://${user}:${password}@${host}:${port}/${database}`);
  const id = randomUUID();
  const other = await counters.pool.connect();
  await other.query("begin");
  await other.query("lock table contact_message in access exclusive mode");
  const answer = await send("192.0.2.9", { id, counters: { ...counters, pool } });
  await other.query("rollback");
  other.release();
  expect(answer).toEqual({ kind: "not-stored" });
  expect(await send("192.0.2.9", { id })).toEqual(sent);
  expect(await stored(id)).toHaveLength(1);
  expect(await several(5, "192.0.2.9")).toEqual([sent, sent, sent, sent, mustWait]);
  await pool.end();
}, 20_000);

test("ARCH-32: a database without our tables is a mistake, not one out of reach", async () => {
  await counters.pool.query("create database without_tables");
  const pool = new Pool({ ...postgres.connection, database: "without_tables" });
  await expect(send("192.0.2.10", { counters: { ...counters, pool } })).rejects.toThrow();
  await pool.end();
});

test("DATA-17, DATA-44: no table holds the address of the sender", async () => {
  const address = "192.0.2.166";
  await several(6, address);
  const { rows: tables } = await counters.pool.query(
    "select quote_ident(schemaname) || '.' || quote_ident(tablename) as name from pg_tables where schemaname not in ('pg_catalog', 'information_schema', 'drizzle')",
  );
  expect(tables.length).toBeGreaterThan(1);
  for (const { name } of tables) {
    const { rows } = await counters.pool.query(`select t::text as line from ${name} t`);
    expect(rows.map((row) => row.line).join("\n")).not.toContain(address);
  }
});
