import { setTimeout as sleep } from "node:timers/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";
import { withTries } from "@/database/tries";
import { type Counters, countRoll } from "@/server/counters";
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

const start = Date.parse("2026-12-28T20:00:50Z");
const after = (seconds: number) => new Date(start + seconds * 1000);

async function roll(address: string, times: number, seconds: number) {
  const waits: (number | null)[] = [];
  for (let n = 0; n < times; n++) waits.push(await countRoll(counters, address, after(seconds)));
  return waits;
}
const free = (times: number) => new Array(times).fill(null);

test("ARCH-55: 30 rolls in a minute, then the address waits as long as the answer says", async () => {
  expect(await roll("192.0.2.1", 30, 0)).toEqual(free(30));
  const [wait] = await roll("192.0.2.1", 1, 10);
  expect(wait).toBeGreaterThan(0);
  expect(wait).toBeLessThanOrEqual(50);
  expect(await roll("192.0.2.1", 1, 10 + (wait ?? 0))).toEqual([null]);
});

test("ARCH-55: it counts any 60 seconds, not each minute of the clock", async () => {
  expect(await roll("192.0.2.2", 1, 0)).toEqual(free(1));
  expect(await roll("192.0.2.2", 29, 50)).toEqual(free(29));
  const [allowed, refused] = await roll("192.0.2.2", 2, 61);
  expect(allowed).toBeNull();
  expect(refused).toBeGreaterThan(0);
});

test("ARCH-55: each network address has its own limit", async () => {
  await roll("192.0.2.3", 31, 0);
  expect(await roll("192.0.2.4", 1, 0)).toEqual([null]);
});

test("ARCH-55: rolls at the same moment all count", async () => {
  const waits = await Promise.all(
    Array.from({ length: 40 }, () => countRoll(counters, "192.0.2.5", after(0))),
  );
  expect(waits.filter((wait) => wait === null)).toHaveLength(30);
});

test("ARCH-55: of 1,000 rolls at the same moment at most 30 are allowed", async () => {
  const pool = new Pool({ ...postgres.connection, max: 5 });
  const count = () => countRoll({ ...counters, pool }, "192.0.2.6", after(0));
  const waits = await Promise.all(Array.from({ length: 1000 }, count));
  const allowed = waits.filter((wait) => wait === null);
  expect(allowed.length).toBeLessThanOrEqual(30);
  expect(allowed.length).toBeGreaterThan(0);
  for (const wait of waits) if (wait !== null) expect(wait).toBeGreaterThan(0);
  expect(await count()).toBeGreaterThan(0);
  await pool.end();
}, 60_000);

test("ARCH-55, DATA-44: the database holds the address only as a keyed hash", async () => {
  const address = "192.0.2.66";
  await roll(address, 30, 0);
  expect(await countRoll({ ...counters, secret: "d".repeat(32) }, address, after(0))).toBeNull();

  const { rows: tables } = await counters.pool.query(
    "select quote_ident(schemaname) || '.' || quote_ident(tablename) as name from pg_tables where schemaname not in ('pg_catalog', 'information_schema', 'drizzle')",
  );
  expect(tables.length).toBeGreaterThan(0);
  for (const { name } of tables) {
    const { rows } = await counters.pool.query(`select t::text as line from ${name} t`);
    expect(rows.map((row) => row.line).join("\n")).not.toContain(address);
  }
});

test("ARCH-92: without a database nothing is counted, and everyone may roll", async () => {
  const pool = new Pool({ host: "127.0.0.1", port: 1 });
  for (let n = 0; n < 31; n++) {
    expect(await countRoll({ ...counters, pool }, "192.0.2.7", after(0))).toBeNull();
  }
  await pool.end();
});

test("ARCH-32, ARCH-92: a mistake of ours comes out as it is, and the next request still counts", async () => {
  const pool = new Pool(postgres.connection);
  const mistake = new TypeError("a mistake of ours");
  const thrown = await withTries(pool, "mistake", after(0), async () => {
    throw mistake;
  }).catch((error) => error);
  expect.soft(thrown).toBe(mistake);
  const waits = await Promise.all(
    Array.from({ length: 31 }, () => countRoll({ ...counters, pool }, "192.0.2.8", after(0))),
  );
  expect(waits.filter((wait) => wait === null)).toHaveLength(30);
  await pool.end();
});

test("ARCH-55: two addresses whose old rows have ended do not lock each other out", async () => {
  // Earlier than every other test here, so that only these two rows have ended.
  const at = (seconds: number) => new Date(Date.parse("2026-01-01T00:00:00Z") + seconds * 1000);
  const inB = Promise.withResolvers<void>();
  const inA = Promise.withResolvers<void>();
  await withTries(counters.pool, "lock-a", at(0), ({ add }) => add(at(10)));
  await withTries(counters.pool, "lock-b", at(0), ({ add }) => add(at(30)));

  // B clears the row of A away, and then A that of B. Then each changes its own rows.
  const b = withTries(counters.pool, "lock-b", at(20), async ({ endAllAt }) => {
    inB.resolve();
    await inA.promise;
    await endAllAt(at(60));
  });
  await inB.promise;
  const a = withTries(counters.pool, "lock-a", at(40), async ({ endAllAt }) => {
    inA.resolve();
    await sleep(200); // B waits for its row by now.
    await endAllAt(at(60));
  });
  const results = await Promise.allSettled([a, b]);
  expect(results.map((result) => result.status)).toEqual(["fulfilled", "fulfilled"]);
}, 20_000);
