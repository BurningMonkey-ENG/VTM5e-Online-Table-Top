import { and, count, eq, isNull, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";
import { TOPICS, type Topic } from "@/contact";
import { contactMessage } from "@/database/schema";
import { clearEnded } from "@/database/tries";
import type { Mail, SendMail } from "@/mail/mail";

/** ARCH-56: far below what the mail service sends in a day. The others go out the next day. */
const MOST_MAILS = 100;
/** The host stops a function that runs too long. */
const MOST_MILLISECONDS = 60_000;

function mailOf(message: typeof contactMessage.$inferSelect): Mail {
  const topic = TOPICS[message.topic as Topic];
  const sentAt = `${message.sentAt.toISOString().slice(0, 16).replace("T", " ")} UTC`;
  return {
    subject: topic,
    text: [
      `Topic: ${topic}`,
      `Sent: ${sentAt}`,
      `Email for the answer: ${message.email ?? "none"}`,
      `Id: ${message.id}`,
      "",
      message.text,
    ].join("\n"),
  };
}

/** ARCH-91: deletes what is over, then sends the messages that wait. Returns how many of each. */
export async function runDailyJob({
  pool,
  sendMail,
  now,
}: {
  pool: Pool;
  sendMail: SendMail | null;
  now: Date;
}) {
  const start = Date.now();
  const db = drizzle(pool);
  const counters = (await clearEnded(db, now)).rowCount ?? 0;
  const isOver = lte(
    contactMessage.sentAt,
    sql`${now.toISOString()}::timestamptz - interval '6 months'`,
  );
  const messages =
    (await db.delete(contactMessage).where(and(isOver, eq(contactMessage.keep, false)))).rowCount ??
    0;

  const waits = isNull(contactMessage.forwardedAt);
  const waiting = await db
    .select({ id: contactMessage.id })
    .from(contactMessage)
    .where(waits)
    .orderBy(sql`random()`) // So that mails which always fail do not hold up the others for good.
    .limit(MOST_MAILS);
  let forwarded = 0;
  for (const { id } of sendMail ? waiting : []) {
    if (Date.now() - start > MOST_MILLISECONDS) break;
    forwarded += await db.transaction(async (db) => {
      const isIt = eq(contactMessage.id, id);
      // Another run that holds or has sent it leaves nothing here.
      const [message] = await db
        .select()
        .from(contactMessage)
        .where(and(isIt, waits))
        .for("update", { skipLocked: true });
      if (!message || !sendMail) return 0;
      try {
        await sendMail(mailOf(message));
      } catch (error) {
        // The errors of src/mail name no address and no text (DATA-61).
        console.error(`A mail was not taken: ${error instanceof Error ? error.message : "?"}`);
        return 0; // It waits for the next day (DATA-83).
      }
      await db.update(contactMessage).set({ forwardedAt: now }).where(isIt);
      return 1;
    });
  }
  const [left] = await db.select({ n: count() }).from(contactMessage).where(waits);
  return { counters, messages, forwarded, waiting: left?.n ?? 0 };
}
