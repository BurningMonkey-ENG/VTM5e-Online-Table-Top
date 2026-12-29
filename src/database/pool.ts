import { Pool } from "pg";

/** One pool for each server. It gives up quickly, so that a sleeping database holds up nobody. */
export function openPool(connectionString: string): Pool {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5_000,
    query_timeout: 5_000,
  });
  // Without this, a connection that the database closes would stop the server.
  pool.on("error", () => console.error("The database closed a connection."));
  // The same for one that is in use. The request that uses it gets the error and handles it.
  pool.on("connect", (client) => client.on("error", () => {}));
  return pool;
}
