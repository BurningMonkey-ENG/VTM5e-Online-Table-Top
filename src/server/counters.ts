import { createHmac } from "node:crypto";
import type { Pool } from "pg";
import { DatabaseBusy, DatabaseUnreachable, withTries } from "@/database/tries";

export type Counters = { pool: Pool; secret: string };

/** How long to wait when too much is asked at once. */
export const BUSY_SECONDS = 5;

/** DATA-44: the database never holds the address itself. */
export const keyOf = ({ secret }: Counters, limit: string, address: string) =>
  createHmac("sha256", secret).update(`${limit}:${address}`).digest("hex");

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
    const key = keyOf(counters, "roll", address);
    return await withTries(counters.pool, key, now, async ({ ends, add }) => {
      if (ends.length >= 30 && ends[0]) return secondsUntil(ends[0], now);
      await add(after(now, 60));
      return null;
    });
  } catch (error) {
    if (error instanceof DatabaseBusy) return BUSY_SECONDS;
    if (!(error instanceof DatabaseUnreachable)) throw error;
    console.error("The database cannot be reached. Rolls are not counted.");
    return null;
  }
}
