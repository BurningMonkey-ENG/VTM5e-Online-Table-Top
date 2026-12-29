import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { count } from "@/count";

const REFUSALS = {
  "site-password": [401, "Enter the site password first."],
  "wrong-origin": [403, "This request did not come from a page of V5 Table."],
  "bad-request": [400, "The app cannot use this request. Nothing was changed."],
  "not-allowed": [403, "You may not do this. Nothing was changed."],
  "wrong-password": [401, "That is not the site password. Check it and try again."],
  "wrong-secret": [401, "Only the daily job can use this address."],
  "other-content": [409, "This message was sent before with another text. Send it again."],
  "not-sent": [503, "Your message was not sent. It is still here. Try again."],
} as const;

/** ARCH-32: a fixed code and a sentence. */
export function refuse(code: keyof typeof REFUSALS) {
  const [status, message] = REFUSALS[code];
  return NextResponse.json({ code, message }, { status });
}

/** PERM-91: the person may do it, but something is missing. The sentence says what. */
export const refuseIncomplete = (message: string) =>
  NextResponse.json({ code: "incomplete", message }, { status: 400 });

/** ARCH-55: "42 seconds" or "15 minutes". */
export const timeToWait = (seconds: number) =>
  seconds < 60 ? count(seconds, "second") : count(Math.ceil(seconds / 60), "minute");

/** ARCH-55: says how long to wait. */
export function tellToWait(code: string, message: string, waitSeconds: number) {
  return NextResponse.json(
    { code, message, waitSeconds },
    { status: 429, headers: { "retry-after": String(waitSeconds) } },
  );
}

/** ARCH-32, DATA-61: the log and the person get the same number, and neither gets any detail. */
export function failUnexpectedly(action: string, error: unknown) {
  const number = randomInt(1000, 10_000);
  const kind = error instanceof Error ? error.name : typeof error;
  console.error(`Error ${number} in ${action}: ${kind}`);
  const message = `Something went wrong. If you report it, name the number ${number}.`;
  return NextResponse.json({ code: "unexpected", message }, { status: 500 });
}
