import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";
import { startLocalPostgres } from "./local-postgres";

const migrationsFolder = "src/database/migrations";
let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let pool: Pool;

beforeAll(async () => {
  postgres = await startLocalPostgres();
  pool = new Pool(postgres.connection);
}, 60_000);

afterAll(async () => {
  await pool?.end();
  await postgres?.stop();
});

test("ARCH-101: tests use a local Postgres 18", async () => {
  const { rows } = await drizzle(pool).execute(sql`select current_setting('server_version') as v`);
  expect(rows[0]?.v).toMatch(/^18\./);
});

test("ARCH-9: every database file runs on an empty database, and only once", async () => {
  const db = drizzle(pool);
  await migrate(db, { migrationsFolder });
  await migrate(db, { migrationsFolder });
  const { rows } = await db.execute(
    sql`select count(*)::int as n from drizzle.__drizzle_migrations`,
  );
  const files = readdirSync(migrationsFolder).filter((file) => file.endsWith(".sql"));
  expect(rows[0]?.n).toBe(files.length);
});

test("ARCH-9: each database file is newer than the one before, or it would be skipped", () => {
  const journal: { entries: { when: number }[] } = JSON.parse(
    readFileSync(`${migrationsFolder}/meta/_journal.json`, "utf8"),
  );
  const times = journal.entries.map((entry) => entry.when);
  expect(times).toEqual([...new Set(times)].sort((a, b) => a - b));
});

test("ARCH-9: the database files say the same as the schema", () => {
  // drizzle-kit accepts only a folder relative to the repository.
  const copy = mkdtempSync(join(tmpdir(), "v5-table-migrations-"));
  try {
    cpSync(migrationsFolder, copy, { recursive: true });
    execFileSync(
      "npx",
      [
        "drizzle-kit",
        "generate",
        "--dialect=postgresql",
        "--schema=src/database/schema.ts",
        `--out=${copy}`,
      ],
      { stdio: "pipe" },
    );
    expect(readdirSync(copy).sort()).toEqual(readdirSync(migrationsFolder).sort());
  } finally {
    rmSync(copy, { recursive: true });
  }
}, 30_000);
