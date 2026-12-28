import type { Pool } from "pg";
import type { Site } from "./settings";

/** The value of the cookie `v5-site`, good for 30 days (PERM-5). */
export function makePass(_site: Site, _now: Date): string {
  throw new Error("not built");
}

/** False for a pass that is missing, made up, changed, too old, or made with another password. */
export function passIsGood(_site: Site, _pass: string | undefined, _now: Date): boolean {
  throw new Error("not built");
}

/**
 * PERM-6 and ARCH-92. `waitSeconds` is null for a wrong password, and a number above 0 while the
 * address has to wait.
 */
export async function trySitePassword(_request: {
  site: Site;
  counters: { pool: Pool; secret: string };
  address: string;
  typed: string;
  now: Date;
}): Promise<{ open: true; pass: string } | { open: false; waitSeconds: number | null }> {
  throw new Error("not built");
}
