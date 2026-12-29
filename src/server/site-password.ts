import { createHmac, timingSafeEqual } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { DatabaseBusy, DatabaseUnreachable, withTries } from "@/database/tries";
import { after, BUSY_SECONDS, type Counters, keyOf, secondsUntil } from "./counters";
import type { Site } from "./settings";

export const PASS_COOKIE = "v5-site";
export const PASS_SECONDS = 30 * 24 * 60 * 60;
const WRONG_TRIES = 10;
const WAIT_SECONDS = 15 * 60;

const sign = (secret: string, text: string) =>
  createHmac("sha256", secret).update(text).digest("hex");

/** Takes the same time wherever the texts differ, and does not tell their length. */
export const isSame = (secret: string, a: string, b: string) =>
  timingSafeEqual(Buffer.from(sign(secret, a)), Buffer.from(sign(secret, b)));

const passUntil = ({ password, secret }: Site, end: string) =>
  `${end}.${sign(secret, `${end}.${password}`)}`;

/** The value of the cookie `v5-site`, good for 30 days (PERM-5). */
export function makePass(site: Site, now: Date): string {
  return passUntil(site, String(Math.floor(now.getTime() / 1000) + PASS_SECONDS));
}

/** False for a pass that is missing, made up, changed, too old, or made with another password. */
export function passIsGood(site: Site, pass: string | undefined, now: Date): boolean {
  const end = pass?.split(".")[0];
  if (!pass || !end) return false;
  return isSame(site.secret, pass, passUntil(site, end)) && Number(end) * 1000 > now.getTime();
}

/**
 * PERM-6 and ARCH-92. `waitSeconds` is null for a wrong password, and a number above 0 while the
 * address has to wait.
 */
export async function trySitePassword({
  site,
  counters,
  address,
  typed,
  now,
}: {
  site: Site;
  counters: Counters;
  address: string;
  typed: string;
  now: Date;
}): Promise<{ open: true; pass: string } | { open: false; waitSeconds: number | null }> {
  const isRight = isSame(site.secret, typed, site.password);
  const open = { open: true, pass: makePass(site, now) } as const;
  const wrong = { open: false, waitSeconds: null } as const;
  try {
    const key = keyOf(counters, "site-password", address);
    return await withTries(counters.pool, key, now, async (tries) => {
      const [end] = tries.ends;
      if (tries.ends.length >= WRONG_TRIES && end) {
        return { open: false, waitSeconds: secondsUntil(end, now) };
      }
      if (isRight) return open;
      const waitEnds = after(now, WAIT_SECONDS);
      await tries.add(waitEnds);
      if (tries.ends.length + 1 === WRONG_TRIES) await tries.endAllAt(waitEnds);
      return wrong;
    });
  } catch (error) {
    if (error instanceof DatabaseBusy) return { open: false, waitSeconds: BUSY_SECONDS };
    if (!(error instanceof DatabaseUnreachable)) throw error;
    console.error("The database cannot be reached. Wrong site passwords are not counted.");
    await wait(1000);
    return isRight ? open : wrong;
  }
}
