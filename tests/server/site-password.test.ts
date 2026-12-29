import { type AddressInfo, connect, createServer, type Socket } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { openPool } from "@/database/pool";
import { withTries } from "@/database/tries";
import { countRoll } from "@/server/counters";
import { makePass, passIsGood, trySitePassword } from "@/server/site-password";
import { startLocalPostgres } from "./local-postgres";

// Invented values.
const site = { password: "invented-password", secret: "s".repeat(32) };
const start = Date.parse("2026-12-28T20:00:00Z");
const after = (seconds: number) => new Date(start + seconds * 1000);
const minutes = (count: number) => after(count * 60);
const days30 = 30 * 24 * 60 * 60;

test("PERM-5: a pass is good for 30 days", () => {
  const pass = makePass(site, after(0));
  expect(passIsGood(site, pass, after(0))).toBe(true);
  expect(passIsGood(site, pass, after(days30 - 1))).toBe(true);
  expect(passIsGood(site, pass, after(days30 + 1))).toBe(false);
});

test("PERM-5: a pass that is missing or made up counts as none", () => {
  for (const pass of [undefined, "", "1", "true", ".", "..", site.password, '{"open":true}']) {
    expect(passIsGood(site, pass, after(0)), String(pass)).toBe(false);
  }
});

test("PERM-5: a pass that was changed anywhere counts as none", () => {
  const pass = makePass(site, after(0));
  for (let place = 0; place < pass.length; place++) {
    const other = pass[place] === "1" ? "2" : "1";
    const changed = pass.slice(0, place) + other + pass.slice(place + 1);
    expect(passIsGood(site, changed, after(0)), changed).toBe(false);
  }
  expect(passIsGood(site, pass.slice(0, -1), after(0))).toBe(false);
  expect(passIsGood(site, `${pass}1`, after(0))).toBe(false);
});

test("PERM-5, PERM-7: a new password or secret ends every pass", () => {
  const pass = makePass(site, after(0));
  expect(passIsGood({ ...site, password: "another-invented-one" }, pass, after(1))).toBe(false);
  expect(passIsGood({ ...site, secret: "t".repeat(32) }, pass, after(1))).toBe(false);
});

test("DATA-63, PERM-7: a pass tells nobody apart and does not hold the password", () => {
  const pass = makePass(site, after(0));
  expect(makePass(site, after(0))).toBe(pass);
  expect(pass).toMatch(/^[\w.~-]+$/); // Fits into a cookie without changes.
  expect(pass).not.toContain(site.password);
  expect(Buffer.from(pass, "base64url").toString()).not.toContain(site.password);
});

let postgres: Awaited<ReturnType<typeof startLocalPostgres>>;
let counters: { pool: Pool; secret: string };

beforeAll(async () => {
  postgres = await startLocalPostgres();
  counters = { pool: new Pool(postgres.connection), secret: "c".repeat(32) };
  await migrate(drizzle(counters.pool), { migrationsFolder: "src/database/migrations" });
}, 60_000);

afterAll(async () => {
  await counters?.pool.end();
  await postgres?.stop();
});

const attempt = (address: string, typed: string, now: Date) =>
  trySitePassword({ site, counters, address, typed, now });
async function wrong(address: string, times: number, now: Date) {
  for (let n = 0; n < times; n++) await attempt(address, "wrong-password-here", now);
}
const isWrong = { open: false, waitSeconds: null };
const mustWait = { open: false, waitSeconds: expect.any(Number) };

test("PERM-5, PERM-A20: the right password gives a pass, any other gives none", async () => {
  const answer = await attempt("192.0.2.1", site.password, after(0));
  expect(answer).toEqual({ open: true, pass: expect.any(String) });
  if (answer.open) expect(passIsGood(site, answer.pass, after(1))).toBe(true);
  for (const typed of [site.password.slice(0, -1), `${site.password}x`, "INVENTED-PASSWORD"]) {
    expect(await attempt("192.0.2.1", typed, after(0))).toEqual(isWrong);
  }
});

test("PERM-6: after 10 wrong tries the address waits 15 minutes, also with the right password", async () => {
  await wrong("192.0.2.2", 9, minutes(0));
  await wrong("192.0.2.2", 1, minutes(14));
  const answer = await attempt("192.0.2.2", site.password, minutes(16));
  expect(answer).toEqual(mustWait);
  // The wait began with the tenth wrong try.
  if (!answer.open) expect(answer.waitSeconds).toBe(13 * 60);
  expect(await attempt("192.0.2.2", site.password, after(29 * 60 - 1))).toEqual(mustWait);
  expect(await attempt("192.0.2.2", site.password, after(29 * 60 + 1))).toMatchObject({
    open: true,
  });
});

test("PERM-6, ARCH-55: only the wrong tries of the last 15 minutes count", async () => {
  await wrong("192.0.2.3", 1, minutes(0));
  await wrong("192.0.2.3", 5, minutes(14));
  await wrong("192.0.2.3", 4, minutes(16));
  expect(await attempt("192.0.2.3", site.password, minutes(16))).toMatchObject({ open: true });
  await wrong("192.0.2.3", 1, minutes(16));
  expect(await attempt("192.0.2.3", site.password, minutes(16))).toEqual(mustWait);
});

test("PERM-6: right tries neither count nor take wrong ones away", async () => {
  await wrong("192.0.2.4", 9, minutes(0));
  for (let n = 0; n < 12; n++) {
    expect(await attempt("192.0.2.4", site.password, minutes(1))).toMatchObject({ open: true });
  }
  await wrong("192.0.2.4", 1, minutes(2));
  expect(await attempt("192.0.2.4", site.password, minutes(2))).toEqual(mustWait);
});

test("PERM-6, ARCH-55: wrong tries at the same moment all count", async () => {
  const answers = await Promise.all(
    Array.from({ length: 20 }, () => attempt("192.0.2.5", "wrong-password-here", minutes(0))),
  );
  // More than 10 of these answers would be more than 10 guesses.
  const guesses = answers.filter((answer) => !answer.open && answer.waitSeconds === null);
  expect(guesses.length).toBeLessThanOrEqual(10);
  expect(await attempt("192.0.2.5", site.password, minutes(0))).toEqual(mustWait);
});

test("PERM-6, ARCH-55: 1,000 tries at the same moment are never more than 10 guesses", async () => {
  const pool = new Pool({ ...postgres.connection, max: 5 });
  const at = (typed: string) =>
    trySitePassword({
      site,
      counters: { ...counters, pool },
      address: "192.0.2.10",
      typed,
      now: minutes(0),
    });
  const answers = await Promise.all(
    Array.from({ length: 1000 }, (_, n) => at(n % 100 === 99 ? site.password : "wrong-password")),
  );
  expect(answers.filter((answer) => answer.open)).toEqual([]);
  const guesses = answers.filter((answer) => !answer.open && answer.waitSeconds === null);
  expect(guesses.length).toBeLessThanOrEqual(10);
  for (const answer of answers) {
    if (!guesses.includes(answer)) expect(answer).toEqual(mustWait);
  }
  expect(await at(site.password)).toEqual(mustWait);
  await pool.end();
}, 60_000);

test("PERM-6: a class of 30 behind one address comes in at the same moment", async () => {
  const pool = new Pool({ ...postgres.connection, max: 5 });
  const answers = await Promise.all(
    Array.from({ length: 30 }, () =>
      trySitePassword({
        site,
        counters: { ...counters, pool },
        address: "192.0.2.11",
        typed: site.password,
        now: minutes(0),
      }),
    ),
  );
  for (const answer of answers) expect(answer).toMatchObject({ open: true });
  await pool.end();
}, 60_000);

test("PERM-6: another address does not wait, and rolls are counted apart", async () => {
  await wrong("192.0.2.6", 10, minutes(0));
  expect(await attempt("192.0.2.7", site.password, minutes(0))).toMatchObject({ open: true });
  expect(await countRoll(counters, "192.0.2.6", minutes(0))).toBeNull();
});

test("ARCH-92: without a database the password works, and each answer waits 1 second", async () => {
  const pool = new Pool({ host: "127.0.0.1", port: 1 });
  const timed = async (typed: string) => {
    const began = performance.now();
    const answer = await trySitePassword({
      site,
      counters: { ...counters, pool },
      address: "192.0.2.8",
      typed,
      now: after(0),
    });
    expect(performance.now() - began).toBeGreaterThanOrEqual(990);
    return answer;
  };
  const answers = await Promise.all(Array.from({ length: 11 }, () => timed("wrong-password-here")));
  expect(answers).toEqual(new Array(11).fill(isWrong));
  expect(await timed(site.password)).toMatchObject({ open: true });
  await pool.end();
}, 20_000);

test("ARCH-92: a database that never answers holds up a whole class only once", async () => {
  const silent = createServer(() => {});
  await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
  const { port } = silent.address() as AddressInfo;
  const pool = new Pool({ host: "127.0.0.1", port, connectionTimeoutMillis: 1_000 });
  const answers = await Promise.all(
    Array.from({ length: 30 }, () =>
      trySitePassword({
        site,
        counters: { ...counters, pool },
        address: "192.0.2.90",
        typed: site.password,
        now: after(0),
      }),
    ),
  );
  expect(answers.filter((answer) => answer.open)).toHaveLength(30);
  silent.close();
}, 10_000);

/** A pool as the server opens it. Its connections carry `name`, so that a test can kill them. */
function serverPool(name: string, port = postgres.connection.port) {
  const { user, password, host, database } = postgres.connection;
  const url = `postgresql://${user}:${password}@${host}:${port}/${database}`;
  return openPool(`${url}?application_name=${name}`);
}
const tryOn = (pool: Pool, address: string, typed: string) =>
  trySitePassword({ site, counters: { ...counters, pool }, address, typed, now: minutes(0) });
const guessesIn = (answers: Awaited<ReturnType<typeof tryOn>>[]) =>
  answers.filter((answer) => !answer.open && answer.waitSeconds === null).length;

/** Somebody else's request loses its connection in the middle. The database goes on working. */
async function killOneInUse(pool: Pool, name: string) {
  const started = Promise.withResolvers<void>();
  const killed = Promise.withResolvers<void>();
  const request = withTries(pool, `somebody-${name}`, minutes(0), async ({ add }) => {
    started.resolve();
    await killed.promise;
    await add(minutes(15));
  });
  const settled = Promise.allSettled([request]);
  await started.promise;
  const { rowCount } = await counters.pool.query(
    "select pg_terminate_backend(pid) from pg_stat_activity where application_name = $1 and state = 'idle in transaction'",
    [name],
  );
  expect(rowCount).toBe(1);
  await sleep(100); // The server hears of it while the request still has the connection.
  killed.resolve();
  await settled;
}

test("PERM-6, ARCH-92: one broken connection ends no wait and gives no guess", async () => {
  const pool = serverPool("one-broken");
  for (let n = 0; n < 10; n++) await tryOn(pool, "192.0.2.20", "wrong-password-here");
  await killOneInUse(pool, "one-broken");
  const right = await tryOn(pool, "192.0.2.20", site.password);
  const answers = await Promise.all(
    Array.from({ length: 200 }, () => tryOn(pool, "192.0.2.20", "wrong-password-here")),
  );
  expect({ right, guesses: guessesIn(answers) }).toEqual({ right: mustWait, guesses: 0 });
  await pool.end();
}, 20_000);

test("PERM-6, ARCH-92: when all idle connections broke, 100 tries are still 10 guesses", async () => {
  const pool = serverPool("all-idle");
  await Promise.all(
    Array.from({ length: 20 }, (_, n) => tryOn(pool, `198.51.100.${n}`, site.password)),
  );
  expect(pool.idleCount).toBeGreaterThan(1);
  await counters.pool.query(
    "select pg_terminate_backend(pid) from pg_stat_activity where application_name = 'all-idle'",
  );
  const answers = await Promise.all(
    Array.from({ length: 100 }, () => tryOn(pool, "192.0.2.21", "wrong-password-here")),
  );
  expect(guessesIn(answers)).toBe(10);
  await pool.end();
}, 20_000);

test("ARCH-92: a connection that breaks while a request uses it does not stop the server", async () => {
  const uncaught: unknown[] = [];
  const note = (error: unknown) => uncaught.push(error);
  process.on("uncaughtException", note);
  const pool = serverPool("in-use");
  await killOneInUse(pool, "in-use");
  await pool.end();
  process.off("uncaughtException", note);
  expect(uncaught).toEqual([]);
});

test("ARCH-32, ARCH-92: a database without our tables is a mistake, not one out of reach", async () => {
  await counters.pool.query("create database without_tables");
  const pool = new Pool({ ...postgres.connection, database: "without_tables" });
  await expect(countRoll({ ...counters, pool }, "192.0.2.22", minutes(0))).rejects.toThrow();
  for (const typed of [site.password, "wrong-password-here"]) {
    await expect(tryOn(pool, "192.0.2.22", typed)).rejects.toThrow();
  }
  await pool.end();
});

test("PERM-6, ARCH-55: a flood from one address does not hold up another", async () => {
  const pool = serverPool("flood");
  const end = Promise.withResolvers<void>();
  // The first of the flood is slow, so that the others are sure to stand behind it.
  const flood = Promise.allSettled(
    Array.from({ length: 300 }, () =>
      withTries(pool, "flood", minutes(0), async () => {
        await end.promise;
      }),
    ),
  );
  const answer = await Promise.race([
    tryOn(pool, "192.0.2.23", site.password),
    sleep(2_000).then(() => "still waits behind the flood"),
  ]);
  end.resolve();
  await flood;
  expect(answer).toMatchObject({ open: true });
  await pool.end();
}, 20_000);

/** A proxy between the server and the database. A test sets `connecting` to break new connections. */
async function openProxy(name: string) {
  const sockets = new Set<Socket>();
  const proxy = {
    hangs: false,
    /** Returns true if it dealt with the new connection itself. */
    connecting: (_near: Socket) => false,
    /** Ends every open connection. The server hears of it before this returns. */
    async cut() {
      for (const socket of sockets) socket.destroy();
      await sleep(100);
    },
    /** From now on, every new connection is refused. */
    refuse: () => between.close(),
    pool: undefined as unknown as Pool,
    async stop() {
      vi.restoreAllMocks();
      for (const socket of sockets) socket.destroy();
      between.close();
      await proxy.pool.end();
    },
  };
  const between = createServer((near) => {
    sockets.add(near);
    near.on("error", () => {});
    if (proxy.connecting(near)) return;
    const far = connect(postgres.connection.port, "127.0.0.1");
    sockets.add(far);
    far.on("error", () => {});
    for (const [from, to] of [
      [near, far],
      [far, near],
    ] as const) {
      from.on("data", (data) => !proxy.hangs && to.write(data));
      from.on("close", () => to.destroy());
    }
  });
  await new Promise<void>((resolve) => between.listen(0, "127.0.0.1", resolve));
  proxy.pool = serverPool(name, (between.address() as AddressInfo).port);
  return proxy;
}

/** From now on, whatever the server remembers is 11 seconds older. */
function elevenSecondsLater() {
  for (const clock of [Date, performance]) {
    const real = clock.now.bind(clock);
    vi.spyOn(clock, "now").mockImplementation(() => real() + 11_000);
  }
}

/** 30 people with the right password at the same moment: all get in, the last within 8 seconds. */
async function classComesIn(pool: Pool, address: string) {
  const people = await Promise.all(
    Array.from({ length: 30 }, async () => {
      const began = process.hrtime.bigint(); // A clock that no test changes.
      const { open } = await tryOn(pool, address, site.password);
      return { open, seconds: Number(process.hrtime.bigint() - began) / 1e9 };
    }),
  );
  expect(people.filter((person) => person.open)).toHaveLength(30);
  expect(Math.max(...people.map((person) => person.seconds))).toBeLessThan(8);
}

test("ARCH-92: a database that worked and then hangs still lets a whole class in", async () => {
  const proxy = await openProxy("hangs");
  try {
    expect(await tryOn(proxy.pool, "192.0.2.24", site.password)).toMatchObject({ open: true });
    proxy.hangs = true;
    elevenSecondsLater();
    await classComesIn(proxy.pool, "192.0.2.24");
  } finally {
    await proxy.stop();
  }
}, 15_000);

test("PERM-6, ARCH-92: a connection that breaks while it opens ends no wait", async () => {
  const proxy = await openProxy("opening");
  try {
    for (let n = 0; n < 10; n++) await tryOn(proxy.pool, "192.0.2.25", "wrong-password-here");
    await proxy.cut(); // So that the next try needs a new connection.
    let resets = 0;
    proxy.connecting = (near) => {
      if (resets > 0) return false;
      resets++;
      near.resetAndDestroy();
      return true;
    };
    const right = await tryOn(proxy.pool, "192.0.2.25", site.password);
    // The wait of PERM-6, not the 5 seconds for a database out of reach.
    expect({ right, resets }).toEqual({ right: { open: false, waitSeconds: 15 * 60 }, resets: 1 });
  } finally {
    await proxy.stop();
  }
}, 10_000);

test("PERM-6, ARCH-92: a server that stood still does not take the database for unreachable", async () => {
  const pool = serverPool("stood-still"); // A fresh one, that knows nothing of the database yet.
  const tries = Promise.all(
    Array.from({ length: 12 }, () => tryOn(pool, "192.0.2.30", "wrong-password-here")),
  );
  await sleep(1); // The first one asks for a connection now.
  standStill(5_500); // Longer than the time a connection gets.
  expect(guessesIn(await tries)).toBeLessThanOrEqual(10); // Out of reach would let all 12 pass.
  await pool.end();
}, 20_000);

const standStill = (time: number) => {
  const end = performance.now() + time;
  while (performance.now() < end);
};

test.each([1, 6])(
  "PERM-6, ARCH-92: connection %i breaks while the server stands still, and no try goes uncounted",
  async (last) => {
    const proxy = await openProxy(`breaks-meanwhile-${last}`);
    try {
      let breaks = 0;
      proxy.connecting = (near) => {
        if (++breaks > last) return false;
        near.destroy();
        if (breaks === last) standStill(3_500);
        return true;
      };
      const answers = await Promise.all(
        Array.from({ length: 50 }, () =>
          tryOn(proxy.pool, `192.0.2.4${last}`, "wrong-password-here"),
        ),
      );
      expect(guessesIn(answers)).toBeLessThanOrEqual(10);
    } finally {
      await proxy.stop();
    }
  },
  20_000,
);

test("ARCH-92: without a database the password also works on a host that stops the server between requests", async () => {
  const proxy = await openProxy("paused");
  try {
    proxy.connecting = () => true; // And never an answer.
    const answer = tryOn(proxy.pool, "192.0.2.32", site.password);
    await sleep(1);
    standStill(1_000);
    expect(await answer).toMatchObject({ open: true });
  } finally {
    await proxy.stop();
  }
}, 20_000);

test("ARCH-92: a database whose connections all break slowly still lets a whole class in", async () => {
  const proxy = await openProxy("slow-break");
  try {
    proxy.connecting = (near) => {
      near.resume();
      setTimeout(() => near.destroy(), 500);
      return true;
    };
    await classComesIn(proxy.pool, "192.0.2.26");
  } finally {
    await proxy.stop();
  }
}, 20_000);

test("ARCH-92: for 10 seconds after the database answered, a failure asks to wait 5 seconds", async () => {
  const proxy = await openProxy("refuses");
  try {
    expect(await tryOn(proxy.pool, "192.0.2.27", site.password)).toMatchObject({ open: true });
    proxy.refuse();
    await proxy.cut();
    const answers = await Promise.all(
      [site.password, ...new Array(11).fill("wrong-password-here")].map((typed) =>
        tryOn(proxy.pool, "192.0.2.27", typed),
      ),
    );
    expect(answers).toEqual(new Array(12).fill({ open: false, waitSeconds: 5 }));
    elevenSecondsLater();
    expect(await tryOn(proxy.pool, "192.0.2.27", site.password)).toMatchObject({ open: true });
  } finally {
    await proxy.stop();
  }
}, 10_000);

/** The hashed keys in the table of counters. */
async function countedKeys() {
  const { rows } = await counters.pool.query("select t::text as line from counter t");
  return new Set(rows.flatMap((row) => row.line.match(/[0-9a-f]{64}/) ?? []));
}

test("PERM-6: while the count of an address is locked, a fresh server checks no try and asks to wait 5 seconds", async () => {
  const address = "192.0.2.28";
  const known = await countedKeys();
  await wrong(address, 1, minutes(0));
  const [key] = [...(await countedKeys())].filter((each) => !known.has(each));
  expect(key).toBeDefined();

  const pool = serverPool("fresh"); // It has not heard from the database yet.
  const other = await counters.pool.connect();
  await other.query("begin");
  await other.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [key]);
  const locked: unknown[] = [];
  try {
    for (const typed of [site.password, "wrong-password-here", "wrong-password-here"]) {
      const began = performance.now();
      locked.push(await tryOn(pool, address, typed));
      expect.soft(performance.now() - began).toBeLessThan(2_000);
    }
  } finally {
    await other.query("rollback");
    other.release();
  }
  expect(locked).toEqual(new Array(3).fill({ open: false, waitSeconds: 5 }));

  // One wrong try was counted before, so 9 guesses are left.
  const answers = await Promise.all(
    Array.from({ length: 30 }, () => tryOn(pool, address, "wrong-password-here")),
  );
  expect(guessesIn(answers)).toBe(9);
  expect(await tryOn(pool, address, site.password)).toEqual(mustWait);
  await pool.end();
}, 20_000);
