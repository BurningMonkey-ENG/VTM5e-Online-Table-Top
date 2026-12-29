// Starts the built app for the browser tests, with a local Postgres (ARCH-101) and invented secrets.
import { spawn } from "node:child_process";
import { createWriteStream, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { startLocalPostgres } from "../server/local-postgres.ts";

const postgres = await startLocalPostgres();
const { user, password, host, port, database } = postgres.connection;
const url = `postgresql://${user}:${password}@${host}:${port}/${database}`;
const pool = new Pool({ connectionString: url });
await migrate(drizzle(pool), { migrationsFolder: "src/database/migrations" });
await pool.end();

// The same values and paths stand in open-site.ts.
const mails = join(tmpdir(), "v5-table-browser-tests-mails.jsonl");
const log = join(tmpdir(), "v5-table-browser-tests.log");
rmSync(mails, { force: true });
const logFile = createWriteStream(log);

function start(port: string, databaseUrl: string) {
  const app = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--port", port],
    {
      stdio: ["inherit", "pipe", "pipe"],
      env: {
        ...process.env,
        SITE_PASSWORD_OFF: "",
        SITE_PASSWORD: "only-for-tests-0123456789",
        SITE_PASSWORD_SECRET: "invented for tests, invented for tests",
        COUNTER_SECRET: "invented for counters, invented for counters",
        DATABASE_URL: databaseUrl,
        ADDRESS_HEADER: "x-test-address",
        CRON_SECRET: "invented-for-the-daily-job-0123456789",
        // The local list wins over the mail service (ARCH-8).
        MAIL_FILE: mails,
        BREVO_API_KEY: "invented-mail-key",
        MAIL_FROM: "app-sender@example.com",
        CONTACT_TO: "site-owner@example.com",
      },
    },
  );
  app.stdout.pipe(process.stdout, { end: false });
  app.stderr.pipe(process.stderr, { end: false });
  app.stdout.pipe(logFile, { end: false });
  app.stderr.pipe(logFile, { end: false });
  return app;
}

// ARCH-92: a second one whose database is out of reach. It is ready before the first one starts.
const withoutDatabase = start("3101", "postgresql://test:test@127.0.0.1:1/none");
for (let tries = 0; tries < 200; tries++) {
  if (await fetch("http://localhost:3101").catch(() => null)) break;
  await new Promise((resolve) => setTimeout(resolve, 100));
}

const app = start("3100", url);
app.on("exit", async (code) => {
  withoutDatabase.kill();
  // On a signal, the package has stopped its Postgres by itself already.
  await postgres.stop().catch(() => {});
  process.exit(code ?? 0);
});
process.on("SIGTERM", () => app.kill());
process.on("SIGINT", () => app.kill());
