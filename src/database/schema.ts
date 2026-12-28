import { bigint, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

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
