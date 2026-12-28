import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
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

type Entry = { when: number; tag: string };
const entriesOf = (journal: string): Entry[] => JSON.parse(journal).entries;
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" });

test("ARCH-9: merged database files stay as they are, and new ones come last", () => {
  const journal = `${migrationsFolder}/meta/_journal.json`;
  const entries = entriesOf(readFileSync(journal, "utf8"));
  const times = entries.map((entry) => entry.when);
  expect(times).toEqual([...new Set(times)].sort((a, b) => a - b));

  // On GitHub this is the newest main, because it tests the pull request merged into it.
  const base = git("merge-base", "origin/main", "HEAD").trim();
  const inBase = git("ls-tree", "-r", "--name-only", base, migrationsFolder);
  const merged = inBase.includes(journal) ? entriesOf(git("show", `${base}:${journal}`)) : [];
  expect(entries.slice(0, merged.length)).toEqual(merged);
  const changed = git(
    "diff",
    "--name-only",
    "--no-renames",
    "--diff-filter=a",
    base,
    "--",
    `${migrationsFolder}/*.sql`,
  );
  expect(changed).toBe("");
});

test("ARCH-9: the database files say the same as the schema", () => {
  const copy = mkdtempSync(join(tmpdir(), "v5-table-migrations-"));
  try {
    cpSync(migrationsFolder, copy, { recursive: true });
    const output = execFileSync(
      "npx",
      [
        "drizzle-kit",
        "generate",
        "--dialect=postgresql",
        "--schema=src/database/schema.ts",
        `--out=${relative(process.cwd(), copy)}`, // An absolute path fails, with exit code 0.
      ],
      { encoding: "utf8" },
    );
    // Only this sentence counts: drizzle-kit also ends with 0 after an error or a question.
    expect(output).toContain("No schema changes");
  } finally {
    rmSync(copy, { recursive: true });
  }
}, 30_000);
