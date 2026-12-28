import { type AddressInfo, createServer } from "node:net";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";
import { countRoll } from "@/server/counters";
import { makePass, passIsGood, trySitePassword } from "@/server/site-password";
import { startLocalPostgres } from "./local-postgres";

// Invented values.
const site = { password: "invented-password", secret: "s".repeat(32) };
const start = Date.parse("2026-12-28T20:00:00Z");
const after = (seconds: number) => new Date(start + seconds * 1000);
const minutes = (count: number) => after(count * 60);
const days30 = 30 * 24 * 60 * 60;

test("PERM-5: a pass is good for 30 days", () => {
  const pass = makePass(site, after(0));
  expect(passIsGood(site, pass, after(0))).toBe(true);
  expect(passIsGood(site, pass, after(days30 - 1))).toBe(true);
  expect(passIsGood(site, pass, after(days30 + 1))).toBe(false);
});

test("PERM-5: a pass that is missing or made up counts as none", () => {
  for (const pass of [undefined, "", "1", "true", ".", "..", site.password, '{"open":true}']) {
    expect(passIsGood(site, pass, after(0)), String(pass)).toBe(false);
  }
});

test("PERM-5: a pass that was changed anywhere counts as none", () => {
  const pass = makePass(site, after(0));
  for (let place = 0; place < pass.length; place++) {
    const other = pass[place] === "1" ? "2" : "1";
    const changed = pass.slice(0, place) + other + pass.slice(place + 1);
    expect(passIsGood(site, changed, after(0)), changed).toBe(false);
  }
  expect(passIsGood(site, pass.slice(0, -1), after(0))).toBe(false);
  expect(passIsGood(site, `${pass}1`, after(0))).toBe(false);
});

test("PERM-5, PERM-7: a new password or secret ends every pass", () => {
  const pass = makePass(site, after(0));
  expect(passIsGood({ ...site, password: "another-invented-one" }, pass, after(1))).toBe(false);
  expect(passIsGood({ ...site, secret: "t".repeat(32) }, pass, after(1))).toBe(false);
});

test("DATA-63, PERM-7: a pass tells nobody apart and does not hold the password", () => {
  const pass = makePass(site, after(0));
  expect(makePass(site, after(0))).toBe(pass);
  expect(pass).toMatch(/^[\w.~-]+$/); // Fits into a cookie without changes.
  expect(pass).not.toContain(site.password);
  expect(Buffer.from(pass, "base64url").toString()).not.toContain(site.password);
});

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let counters: { pool: Pool; secret: string };

beforeAll(async () => {
  postgres = await startLocalPostgres();
  counters = { pool: new Pool(postgres.connection), secret: "c".repeat(32) };
  await migrate(drizzle(counters.pool), { migrationsFolder: "src/database/migrations" });
}, 60_000);

afterAll(async () => {
  await counters?.pool.end();
  await postgres?.stop();
});

const attempt = (address: string, typed: string, now: Date) =>
  trySitePassword({ site, counters, address, typed, now });
async function wrong(address: string, times: number, now: Date) {
  for (let n = 0; n < times; n++) await attempt(address, "wrong-password-here", now);
}
const isWrong = { open: false, waitSeconds: null };
const mustWait = { open: false, waitSeconds: expect.any(Number) };

test("PERM-5, PERM-A20: the right password gives a pass, any other gives none", async () => {
  const answer = await attempt("192.0.2.1", site.password, after(0));
  expect(answer).toEqual({ open: true, pass: expect.any(String) });
  if (answer.open) expect(passIsGood(site, answer.pass, after(1))).toBe(true);
  for (const typed of [site.password.slice(0, -1), `${site.password}x`, "INVENTED-PASSWORD"]) {
    expect(await attempt("192.0.2.1", typed, after(0))).toEqual(isWrong);
  }
});

test("PERM-6: after 10 wrong tries the address waits 15 minutes, also with the right password", async () => {
  await wrong("192.0.2.2", 9, minutes(0));
  await wrong("192.0.2.2", 1, minutes(14));
  const answer = await attempt("192.0.2.2", site.password, minutes(16));
  expect(answer).toEqual(mustWait);
  // The wait began with the tenth wrong try.
  if (!answer.open) expect(answer.waitSeconds).toBe(13 * 60);
  expect(await attempt("192.0.2.2", site.password, after(29 * 60 - 1))).toEqual(mustWait);
  expect(await attempt("192.0.2.2", site.password, after(29 * 60 + 1))).toMatchObject({
    open: true,
  });
});

test("PERM-6, ARCH-55: only the wrong tries of the last 15 minutes count", async () => {
  await wrong("192.0.2.3", 1, minutes(0));
  await wrong("192.0.2.3", 5, minutes(14));
  await wrong("192.0.2.3", 4, minutes(16));
  expect(await attempt("192.0.2.3", site.password, minutes(16))).toMatchObject({ open: true });
  await wrong("192.0.2.3", 1, minutes(16));
  expect(await attempt("192.0.2.3", site.password, minutes(16))).toEqual(mustWait);
});

test("PERM-6: right tries neither count nor take wrong ones away", async () => {
  await wrong("192.0.2.4", 9, minutes(0));
  for (let n = 0; n < 12; n++) {
    expect(await attempt("192.0.2.4", site.password, minutes(1))).toMatchObject({ open: true });
  }
  await wrong("192.0.2.4", 1, minutes(2));
  expect(await attempt("192.0.2.4", site.password, minutes(2))).toEqual(mustWait);
});

test("PERM-6, ARCH-55: wrong tries at the same moment all count", async () => {
  const answers = await Promise.all(
    Array.from({ length: 20 }, () => attempt("192.0.2.5", "wrong-password-here", minutes(0))),
  );
  // More than 10 of these answers would be more than 10 guesses.
  const guesses = answers.filter((answer) => !answer.open && answer.waitSeconds === null);
  expect(guesses.length).toBeLessThanOrEqual(10);
  expect(await attempt("192.0.2.5", site.password, minutes(0))).toEqual(mustWait);
});

test("PERM-6, ARCH-55: 1,000 tries at the same moment are never more than 10 guesses", async () => {
  const pool = new Pool({ ...postgres.connection, max: 5 });
  const at = (typed: string) =>
    trySitePassword({
      site,
      counters: { ...counters, pool },
      address: "192.0.2.10",
      typed,
      now: minutes(0),
    });
  const answers = await Promise.all(
    Array.from({ length: 1000 }, (_, n) => at(n % 100 === 99 ? site.password : "wrong-password")),
  );
  expect(answers.filter((answer) => answer.open)).toEqual([]);
  const guesses = answers.filter((answer) => !answer.open && answer.waitSeconds === null);
  expect(guesses.length).toBeLessThanOrEqual(10);
  for (const answer of answers) {
    if (!guesses.includes(answer)) expect(answer).toEqual(mustWait);
  }
  expect(await at(site.password)).toEqual(mustWait);
  await pool.end();
}, 60_000);

test("PERM-6: a class of 30 behind one address comes in at the same moment", async () => {
  const pool = new Pool({ ...postgres.connection, max: 5 });
  const answers = await Promise.all(
    Array.from({ length: 30 }, () =>
      trySitePassword({
        site,
        counters: { ...counters, pool },
        address: "192.0.2.11",
        typed: site.password,
        now: minutes(0),
      }),
    ),
  );
  for (const answer of answers) expect(answer).toMatchObject({ open: true });
  await pool.end();
}, 60_000);

test("PERM-6: another address does not wait, and rolls are counted apart", async () => {
  await wrong("192.0.2.6", 10, minutes(0));
  expect(await attempt("192.0.2.7", site.password, minutes(0))).toMatchObject({ open: true });
  expect(await countRoll(counters, "192.0.2.6", minutes(0))).toBeNull();
});

test("ARCH-92: without a database the password works, and each answer waits 1 second", async () => {
  const pool = new Pool({ host: "127.0.0.1", port: 1 });
  const timed = async (typed: string) => {
    const began = performance.now();
    const answer = await trySitePassword({
      site,
      counters: { ...counters, pool },
      address: "192.0.2.8",
      typed,
      now: after(0),
    });
    expect(performance.now() - began).toBeGreaterThanOrEqual(990);
    return answer;
  };
  const answers = await Promise.all(Array.from({ length: 11 }, () => timed("wrong-password-here")));
  expect(answers).toEqual(new Array(11).fill(isWrong));
  expect(await timed(site.password)).toMatchObject({ open: true });
  await pool.end();
}, 20_000);

test("ARCH-92: a database that never answers holds up a whole class only once", async () => {
  const silent = createServer(() => {});
  await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
  const { port } = silent.address() as AddressInfo;
  const pool = new Pool({ host: "127.0.0.1", port, connectionTimeoutMillis: 1_000 });
  const answers = await Promise.all(
    Array.from({ length: 30 }, () =>
      trySitePassword({
        site,
        counters: { ...counters, pool },
        address: "192.0.2.90",
        typed: site.password,
        now: after(0),
      }),
    ),
  );
  expect(answers.filter((answer) => answer.open)).toHaveLength(30);
  silent.close();
}, 10_000);
