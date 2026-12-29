import { eq } from "drizzle-orm";
import type { Message } from "@/contact";
import { contactMessage } from "@/database/schema";
import { type Database, DatabaseBusy, DatabaseUnreachable, withTries } from "@/database/tries";
import { after, type Counters, keyOf, secondsUntil } from "./counters";

const MOST_IN_AN_HOUR = 5;

export type Taken =
  | { kind: "sent" }
  | { kind: "wait"; seconds: number }
  /** This id came before, with another message (ARCH-52). */
  | { kind: "other-content" }
  | { kind: "not-stored" };

/** What became of the message with this id. Undefined: it never arrived. */
async function earlier(db: Database, id: string, message: Message): Promise<Taken | undefined> {
  const [stored] = await db.select().from(contactMessage).where(eq(contactMessage.id, id));
  if (!stored) return undefined;
  const isSame =
    stored.topic === message.topic &&
    stored.text === message.text &&
    stored.email === message.email;
  return { kind: isSame ? "sent" : "other-content" };
}

/** DATA-83, DATA-86: stores a message once, however often it is sent. Counts only what it stores. */
export async function takeMessage({
  counters,
  address,
  id,
  message,
  now,
}: {
  counters: Counters;
  address: string;
  id: string;
  message: Message;
  now: Date;
}): Promise<Taken> {
  try {
    const key = keyOf(counters, "contact", address);
    return await withTries(counters.pool, key, now, async ({ db, ends, add }) => {
      const before = await earlier(db, id, message);
      if (before) return before;
      if (ends.length >= MOST_IN_AN_HOUR && ends[0]) {
        return { kind: "wait", seconds: secondsUntil(ends[0], now) };
      }
      const { rowCount } = await db
        .insert(contactMessage)
        .values({ id, ...message, sentAt: now })
        .onConflictDoNothing();
      // The same id came from another address at the same moment.
      if (!rowCount) return (await earlier(db, id, message)) ?? { kind: "not-stored" };
      await add(after(now, 60 * 60));
      return { kind: "sent" };
    });
  } catch (error) {
    if (error instanceof DatabaseBusy || error instanceof DatabaseUnreachable) {
      console.error("The database did not take a contact message.");
      return { kind: "not-stored" };
    }
    throw error;
  }
}
