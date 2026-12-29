import { and, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool, PoolClient } from "pg";
import { counter } from "./schema";

/** A connection, a pool, or what a transaction gives. */
export type Database = Pick<NodePgDatabase, "select" | "insert" | "update" | "delete">;

/** The database cannot be reached: the limits go on without counting (ARCH-92). */
export class DatabaseUnreachable extends Error {}
/** The database works, but too much is asked of it. Never a reason to go on without counting. */
export class DatabaseBusy extends Error {}

export type Tries = {
  /** What is done here happens together with counting, or not at all (ARCH-31). */
  db: Database;
  /** When each try that still counts ends, the earliest first. */
  ends: Date[];
  add: (endsAt: Date) => Promise<unknown>;
  /** Lets all of them end at the same time. */
  endAllAt: (endsAt: Date) => Promise<unknown>;
};

/** More than a class behind one address needs. */
const MOST_AT_ONCE = 50;
/** The tries of one key that wait here. They run one after the other, so one key holds one connection. */
const queues = new Map<string, { length: number; last: Promise<unknown> }>();

/** What is known of each database. The times are those of this server. */
const health = new WeakMap<Pool, { workedAt: number; brokenUntil: number }>();
const healthOf = (pool: Pool) => {
  const known = health.get(pool) ?? { workedAt: 0, brokenUntil: 0 };
  health.set(pool, known);
  return known;
};

/** Hands the tries of one key to `decide`, while no other request can change them. */
export async function withTries<T>(
  pool: Pool,
  keyHash: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  const queue = queues.get(keyHash) ?? { length: 0, last: Promise.resolve() };
  if (queue.length >= MOST_AT_ONCE) throw new DatabaseBusy();
  queues.set(keyHash, queue);
  queue.length++;
  const turn = queue.last.then(() => run(pool, keyHash, now, decide));
  queue.last = turn.catch(() => {});
  try {
    return await turn;
  } finally {
    queue.length--;
    if (queue.length === 0) queues.delete(keyHash);
  }
}

const milliseconds = () => Number(process.hrtime.bigint() / 1_000_000n);
let beat = milliseconds();
let lateAt = Number.NEGATIVE_INFINITY;
setInterval(() => {
  if (milliseconds() - beat > 300) lateAt = milliseconds();
  beat = milliseconds();
}, 100).unref();
/** This server was too busy to look at the clock, or the host had stopped it for a while. */
const stoodStillSince = (time: number) => milliseconds() - beat > 300 || lateAt > time;

/** A connection broke. The database itself may well work. */
class ConnectionBroke extends Error {}
/** No connection, or no answer in time. Asking again at once would only take longer. */
class NoAnswer extends Error {}

async function run<T>(
  pool: Pool,
  keyHash: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  const state = healthOf(pool);
  const began = Date.now();
  let start = began;
  let stops = 0;
  // Every waiting connection of the pool can be a broken one. The one after them is new.
  for (let left = pool.options.max; left >= 0 && Date.now() - start < 3_000; left--) {
    const asked = milliseconds();
    try {
      return await runOnce(pool, keyHash, now, decide);
    } catch (error) {
      if (!(error instanceof NoAnswer || error instanceof ConnectionBroke)) throw error;
      if (stoodStillSince(asked)) {
        // The time ran out here, so this says nothing about the database. Ask once more.
        if (++stops > 1) throw new DatabaseBusy();
        start = Date.now();
        left = pool.options.max + 1;
      } else if (error instanceof NoAnswer) break;
    }
  }
  // It worked a moment ago, so this may pass. Until then nobody gets in without being counted.
  if (began - state.workedAt < 10_000) throw new DatabaseBusy();
  state.brokenUntil = Date.now() + 5_000;
  throw new DatabaseUnreachable();
}

async function runOnce<T>(
  pool: Pool,
  keyHash: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  const state = healthOf(pool);
  // It just failed to answer, so nobody else waits for the same.
  if (Date.now() < state.brokenUntil) throw new DatabaseUnreachable();

  let client: PoolClient | undefined;
  let failure: Error | undefined;
  try {
    client = await pool.connect();
    const result = await count(drizzle(client), keyHash, now, decide);
    state.workedAt = Date.now();
    return result;
  } catch (error) {
    failure = sort(error, client !== undefined);
    throw failure;
  } finally {
    client?.release(failure);
  }
}

/** The error with the errors inside it. Drizzle wraps those of the database. */
const chain = (error: unknown): Error[] =>
  error instanceof Error ? [error, ...chain(error.cause)] : [];

function sort(error: unknown, wasConnected: boolean): Error {
  const errors = chain(error);
  const codes = errors.map((each) => ("code" in each ? String(each.code) : ""));
  const says = (words: RegExp) => errors.some((each) => words.test(each.message));

  // 53: Postgres is full. 55P03: the lock below is still taken.
  if (codes.some((code) => code.startsWith("53") || code === "55P03")) return new DatabaseBusy();
  if (says(/^Query read timeout|^timeout exceeded|due to connection timeout/)) {
    return new NoAnswer();
  }
  // 08 and 57P: Postgres closed the connection. The others come from the network and from pg.
  if (
    codes.some((code) => /^(08|57P|ECONNRESET$|EPIPE$|ETIMEDOUT$)/.test(code)) ||
    says(/^Connection terminated|is not queryable$/)
  ) {
    return new ConnectionBroke();
  }
  if (!wasConnected) return new NoAnswer();
  return errors[0] ?? new Error(String(error)); // A mistake of ours (ARCH-32).
}

/** Clears away the tries that have ended, but not what another request is clearing away. */
export function clearEnded(db: Database, now: Date) {
  const ended = db
    .select({ id: counter.id })
    .from(counter)
    .where(lte(counter.endsAt, now))
    .for("update", { skipLocked: true });
  return db.delete(counter).where(inArray(counter.id, ended));
}

function count<T>(
  database: NodePgDatabase,
  keyHash: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  return database.transaction(async (db) => {
    // PERM-6: far less than the time after which the pool gives up, because that looks like a
    // database out of reach, and then nobody is counted.
    await db.execute(sql`set local lock_timeout = '500ms'`);
    await db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${keyHash}, 0))`);
    await clearEnded(db, now);

    const counting = and(eq(counter.keyHash, keyHash), gt(counter.endsAt, now));
    const rows = await db
      .select({ endsAt: counter.endsAt })
      .from(counter)
      .where(counting)
      .orderBy(counter.endsAt);
    return decide({
      db,
      ends: rows.map((row) => row.endsAt),
      add: (endsAt) => db.insert(counter).values({ keyHash, endsAt }),
      endAllAt: (endsAt) => db.update(counter).set({ endsAt }).where(counting),
    });
  });
}
