import { attachDatabasePool } from "@vercel/functions";
import type { Pool } from "pg";

/** Closes idle connections before Vercel puts a function to sleep. On another host it does nothing. */
export const attachPool = (pool: Pool) => attachDatabasePool(pool);
