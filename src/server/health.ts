import type { Pool } from "pg";

const asking = new WeakMap<Pool, Promise<boolean>>();

/** ARCH-90. All who ask while a question is open share it, so they hold one connection together. */
export function databaseWorks(pool: Pool): Promise<boolean> {
  const open = asking.get(pool);
  if (open) return open;
  const question = pool
    .query("select 1")
    .then(
      () => true,
      () => false,
    )
    .finally(() => asking.delete(pool));
  asking.set(pool, question);
  return question;
}
