import { mkdtemp } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import EmbeddedPostgres from "embedded-postgres";

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer().once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(typeof address === "object" && address ? address.port : 0));
    });
  });
}

/** ARCH-101: a new, empty Postgres on this computer. Stopping it deletes its data. */
export async function startLocalPostgres() {
  const port = await freePort();
  const postgres = new EmbeddedPostgres({
    databaseDir: await mkdtemp(join(tmpdir(), "v5-table-")),
    port,
    user: "test",
    password: "test",
    persistent: false,
    createPostgresUser: process.getuid?.() === 0, // Postgres refuses to run as root.
    initdbFlags: ["--encoding=UTF8", "--locale=C"], // Names in every script (ARCH-60).
    onLog: () => {},
  });
  await postgres.initialise();
  await postgres.start();
  return {
    connection: { host: "127.0.0.1", port, user: "test", password: "test", database: "postgres" },
    stop: async () => {
      // `pool.end()` returns before its connections are closed, and stopping would cut them.
      const client = postgres.getPgClient();
      await client.connect();
      const others =
        "select 1 from pg_stat_activity where backend_type = 'client backend' and pid <> pg_backend_pid()";
      for (let tries = 0; tries < 50 && (await client.query(others)).rowCount; tries++) {
        await setTimeout(20);
      }
      await client.end();
      await postgres.stop();
    },
  };
}
