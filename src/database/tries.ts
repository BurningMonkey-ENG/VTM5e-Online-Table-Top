import { and, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool, PoolClient } from "pg";
import { counter } from "./schema";

/** The database cannot be reached: the limits go on without counting (ARCH-92). */
export class DatabaseUnreachable extends Error {}
/** The database works, but too much is asked of it. Never a reason to go on without counting. */
export class DatabaseBusy extends Error {}

export type Tries = {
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

async function run<T>(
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
    failure = sort(error, client !== undefined, Date.now() - state.workedAt < 10_000);
    if (failure instanceof DatabaseUnreachable) state.brokenUntil = Date.now() + 5_000;
    throw failure;
  } finally {
    client?.release(failure);
  }
}

/** The code of Postgres, also inside an error of drizzle. */
function codeOf(error: unknown): string | undefined {
  if (!(error instanceof Error)) return undefined;
  if ("severity" in error && "code" in error) return String(error.code);
  return codeOf(error.cause);
}

function sort(error: unknown, wasConnected: boolean, workedJustNow: boolean): Error {
  const code = codeOf(error);
  if (code?.startsWith("53")) return new DatabaseBusy(); // Postgres says that it is full.
  // 08 and 57: the connection broke, or the database stops or starts. Others are our own mistakes.
  if (wasConnected && code && !/^(08|57)/.test(code)) {
    return error instanceof Error ? error : new Error("The database refused.");
  }
  const text = error instanceof Error ? `${error.message} ${error.cause}` : "";
  return /timeout/i.test(text) && workedJustNow ? new DatabaseBusy() : new DatabaseUnreachable();
}

function count<T>(
  database: NodePgDatabase,
  keyHash: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  return database.transaction(async (db) => {
    await db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${keyHash}, 0))`);
    // Every key clears away what has ended, but not what another request is clearing away.
    const ended = db
      .select({ id: counter.id })
      .from(counter)
      .where(lte(counter.endsAt, now))
      .for("update", { skipLocked: true });
    await db.delete(counter).where(inArray(counter.id, ended));

    const counting = and(eq(counter.keyHash, keyHash), gt(counter.endsAt, now));
    const rows = await db
      .select({ endsAt: counter.endsAt })
      .from(counter)
      .where(counting)
      .orderBy(counter.endsAt);
    return decide({
      ends: rows.map((row) => row.endsAt),
      add: (endsAt) => db.insert(counter).values({ keyHash, endsAt }),
      endAllAt: (endsAt) => db.update(counter).set({ endsAt }).where(counting),
    });
  });
}
