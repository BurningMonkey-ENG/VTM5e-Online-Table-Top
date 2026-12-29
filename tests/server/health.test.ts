import { type AddressInfo, connect, createServer, type Socket } from "node:net";
import { Pool } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";
import { openPool } from "@/database/pool";
import { databaseWorks } from "@/server/health";
import { startLocalPostgres } from "./local-postgres";

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;

beforeAll(async () => {
  postgres = await startLocalPostgres();
}, 60_000);

afterAll(async () => {
  await postgres?.stop();
});

test("ARCH-90: yes for a database that works, no for one out of reach, also at the same moment", async () => {
  const works = new Pool(postgres.connection);
  const broken = new Pool({ host: "127.0.0.1", port: 1 });
  expect(await Promise.all([databaseWorks(works), databaseWorks(broken)])).toEqual([true, false]);
  await works.end();
  await broken.end();
});

test("ARCH-90: 200 who ask at once share one question", async () => {
  const pool = new Pool({ ...postgres.connection, max: 5 });
  let used = 0;
  pool.on("acquire", () => used++);
  const answers = await Promise.all(Array.from({ length: 200 }, () => databaseWorks(pool)));
  expect(new Set(answers)).toEqual(new Set([true]));
  expect(used).toBe(1);
  await pool.end();
});

test("ARCH-90: the answer changes when the database goes and comes back", async () => {
  let up = true;
  const sockets = new Set<Socket>();
  const proxy = createServer((near) => {
    near.on("error", () => {});
    if (!up) return near.destroy();
    const far = connect(postgres.connection.port, "127.0.0.1").on("error", () => {});
    sockets.add(near).add(far);
    near.pipe(far).pipe(near);
    near.on("close", () => far.destroy());
    far.on("close", () => near.destroy());
  });
  await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
  const { user, password, database } = postgres.connection;
  const { port } = proxy.address() as AddressInfo;
  const pool = openPool(`postgresql://${user}:${password}@127.0.0.1:${port}/${database}`);
  const answer = () => databaseWorks(pool);

  expect(await answer()).toBe(true);
  up = false;
  for (const socket of sockets) socket.destroy();
  await expect.poll(answer, { timeout: 10_000 }).toBe(false);
  up = true;
  await expect.poll(answer, { timeout: 10_000 }).toBe(true);
  await pool.end();
  proxy.close();
}, 25_000);

test("ARCH-90: a database that never answers is a no, not an endless wait", async () => {
  const silent = createServer(() => {});
  await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
  const { port } = silent.address() as AddressInfo;
  const pool = openPool(`postgresql://test:test@127.0.0.1:${port}/none`);
  expect(await databaseWorks(pool)).toBe(false);
  await pool.end();
  silent.close();
}, 8_000);
