import type { Pool } from "pg";

export type Counters = { pool: Pool; secret: string };

/**
 * ARCH-55: counts a roll of this address, 30 in a minute. Null: it may roll, also when the database
 * cannot be reached (ARCH-92). Otherwise the number of seconds to wait.
 */
export async function countRoll(
  _counters: Counters,
  _address: string,
  _now: Date,
): Promise<number | null> {
  throw new Error("not built");
}
