import { openPool } from "@/database/pool";
import { attachPool } from "@/host/vercel";
import { brevo } from "@/mail/brevo";
import { mailFile } from "@/mail/file";
import type { SendMail } from "@/mail/mail";
import type { Counters } from "./counters";
import { readSettings, type Settings } from "./settings";

type Running = Settings & { counters: Counters | null; sendMail: SendMail | null };
let running: Running | undefined;

/** The settings of the running server and its database. Read when first used, not while building. */
export function app(): Running {
  if (!running) {
    const settings = readSettings(process.env);
    const { database, mail } = settings;
    const pool = database && openPool(database.url);
    if (pool) attachPool(pool);
    running = {
      ...settings,
      counters: pool && { pool, secret: database.counterSecret },
      sendMail: mail && ("file" in mail ? mailFile(mail.file) : brevo(mail)),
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
