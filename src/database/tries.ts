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

/** More than a class behind one address needs, and few enough to be done long before a timeout. */
const MOST_AT_ONCE = 50;
const waitingFor = new Map<string, number>();
const inUse = new WeakMap<Pool, number>();

/** Hands the tries of one key to `decide`, while no other request can change them. */
export async function withTries<T>(
  pool: Pool,
  keyHash: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  const atOnce = waitingFor.get(keyHash) ?? 0;
  if (atOnce >= MOST_AT_ONCE) throw new DatabaseBusy();
  waitingFor.set(keyHash, atOnce + 1);
  try {
    const client = await connect(pool);
    let failure: Error | undefined;
    try {
      return await count(drizzle(client), keyHash, now, decide);
    } catch (error) {
      failure = kindOf(error);
      throw failure;
    } finally {
      inUse.set(pool, (inUse.get(pool) ?? 1) - 1);
      client.release(failure);
    }
  } finally {
    const left = (waitingFor.get(keyHash) ?? 1) - 1;
    if (left > 0) waitingFor.set(keyHash, left);
    else waitingFor.delete(keyHash);
  }
}

async function connect(pool: Pool): Promise<PoolClient> {
  try {
    const client = await pool.connect();
    inUse.set(pool, (inUse.get(pool) ?? 0) + 1);
    return client;
  } catch (error) {
    // While others are served, it is only full. Class 53 is Postgres itself saying so.
    const isFull = (inUse.get(pool) ?? 0) > 0 || codeOf(error)?.startsWith("53");
    throw isFull ? new DatabaseBusy() : new DatabaseUnreachable();
  }
}

/** The code of Postgres, also inside an error of drizzle. */
function codeOf(error: unknown): string | undefined {
  if (!(error instanceof Error)) return undefined;
  if ("severity" in error && "code" in error) return String(error.code);
  return codeOf(error.cause);
}

/** Sorts what went wrong after the connection stood. */
function kindOf(error: unknown): Error {
  const code = codeOf(error);
  // 08 and 57: the connection broke, or the database stops or starts.
  if (code && !/^(08|57)/.test(code)) {
    return error instanceof Error ? error : new Error("The database refused.");
  }
  const text = error instanceof Error ? `${error.message} ${error.cause}` : "";
  return /timeout/i.test(text) ? new DatabaseBusy() : new DatabaseUnreachable();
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

    const mine = eq(counter.keyHash, keyHash);
    const rows = await db
      .select({ endsAt: counter.endsAt })
      .from(counter)
      .where(and(mine, gt(counter.endsAt, now)))
      .orderBy(counter.endsAt);
    return decide({
      ends: rows.map((row) => row.endsAt),
      add: (endsAt) => db.insert(counter).values({ keyHash, endsAt }),
      endAllAt: (endsAt) => db.update(counter).set({ endsAt }).where(mine),
    });
  });
}
