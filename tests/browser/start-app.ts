// Starts the built app for the browser tests, with a local Postgres (ARCH-101) and invented secrets.
import { spawn } from "node:child_process";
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

const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--port", "3100"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      SITE_PASSWORD_OFF: "",
      SITE_PASSWORD: "only-for-tests-0123456789",
      SITE_PASSWORD_SECRET: "invented for tests, invented for tests",
      COUNTER_SECRET: "invented for counters, invented for counters",
      DATABASE_URL: url,
      ADDRESS_HEADER: "x-test-address",
    },
  },
);
app.on("exit", async (code) => {
  // On a signal, the package has stopped its Postgres by itself already.
  await postgres.stop().catch(() => {});
  process.exit(code ?? 0);
});
process.on("SIGTERM", () => app.kill());
process.on("SIGINT", () => app.kill());
