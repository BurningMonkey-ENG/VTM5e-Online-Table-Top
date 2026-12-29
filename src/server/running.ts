import { openPool } from "@/database/pool";
import type { Counters } from "./counters";
import { readSettings, type Settings } from "./settings";

type Running = Settings & { counters: Counters | null };
let running: Running | undefined;

/** The settings of the running server and its database. Read when first used, not while building. */
export function app(): Running {
  if (!running) {
    const settings = readSettings(process.env);
    const { database } = settings;
    running = {
      ...settings,
      counters: database && { pool: openPool(database.url), secret: database.counterSecret },
    };
  }
  return running;
}

/** ARCH-10, PERM-8: a server with a missing setting does not start. */
export function stopWithoutSettings() {
  try {
    app();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "The settings cannot be read.");
    process.exit(1);
  }
}
