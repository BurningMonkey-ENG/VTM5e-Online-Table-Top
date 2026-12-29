import { appendFile } from "node:fs/promises";
import type { SendMail } from "./mail";

/** ARCH-8: on one's own computer, mails are lines in a file. */
export const mailFile =
  (path: string): SendMail =>
  (mail) =>
    appendFile(path, `${JSON.stringify(mail)}\n`);
