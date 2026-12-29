import { bigint, boolean, index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// After a change here, run `npm run db:migration`.

/** DATA-18: one row for each try that counts against a limit. Holds no readable address. */
export const counter = pgTable(
  "counter",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    keyHash: text("key_hash").notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    index("counter_key_hash").on(table.keyHash),
    index("counter_ends_at").on(table.endsAt),
  ],
);

/** DATA-17: a message from the contact form. It belongs to nobody. */
export const contactMessage = pgTable("contact_message", {
  /** Made by the page, so that a message sent twice is stored once (ARCH-50). */
  id: uuid().primaryKey(),
  topic: text().notNull(),
  text: text().notNull(),
  email: text(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull(),
  /** Null: its mail was not sent yet. */
  forwardedAt: timestamp("forwarded_at", { withTimezone: true }),
  /** PERM-218: set by hand, for a message that has to stay longer than 6 months. */
  keep: boolean().notNull().default(false),
});
