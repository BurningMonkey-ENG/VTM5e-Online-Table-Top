import { createHmac } from "node:crypto";
import { and, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";
import { counter } from "@/database/schema";

export type Counters = { pool: Pool; secret: string };

type Tries = {
  /** When each try that still counts ends, the earliest first. */
  ends: Date[];
  add: (endsAt: Date) => Promise<unknown>;
  /** Lets all of them end at the same time. */
  endAllAt: (endsAt: Date) => Promise<unknown>;
};

/**
 * Hands the tries of one address to `decide`, while no other request can change them. Throws when
 * the database cannot be reached.
 */
export async function withTries<T>(
  { pool, secret }: Counters,
  limit: string,
  address: string,
  now: Date,
  decide: (tries: Tries) => Promise<T>,
): Promise<T> {
  const keyHash = createHmac("sha256", secret).update(`${limit}:${address}`).digest("hex");
  return drizzle(pool).transaction(async (db) => {
    await db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${keyHash}, 0))`);
    await deleteEnded(db, now);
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

/** DATA-44: nothing stays longer than it counts. Skips rows that another request is deleting. */
function deleteEnded(db: Pick<NodePgDatabase, "delete" | "select">, now: Date) {
  const ended = db
    .select({ id: counter.id })
    .from(counter)
    .where(lte(counter.endsAt, now))
    .for("update", { skipLocked: true });
  return db.delete(counter).where(inArray(counter.id, ended));
}

export const secondsUntil = (end: Date, now: Date) =>
  Math.ceil((end.getTime() - now.getTime()) / 1000);

export const after = (now: Date, seconds: number) => new Date(now.getTime() + seconds * 1000);

/**
 * ARCH-55: counts a roll of this address, 30 in a minute. Null: it may roll, also when the database
 * cannot be reached (ARCH-92). Otherwise the number of seconds to wait.
 */
export async function countRoll(
  counters: Counters,
  address: string,
  now: Date,
): Promise<number | null> {
  try {
    return await withTries(counters, "roll", address, now, async ({ ends, add }) => {
      if (ends.length >= 30 && ends[0]) return secondsUntil(ends[0], now);
      await add(after(now, 60));
      return null;
    });
  } catch {
    console.error("The database cannot be reached. Rolls are not counted.");
    return null;
  }
}
