import { NextResponse } from "next/server";
import { z } from "zod";
import { addressOf, handle } from "@/server/entry";
import { refuse, tellToWait } from "@/server/refusals";
import { app } from "@/server/running";
import { PASS_COOKIE, PASS_SECONDS, trySitePassword } from "@/server/site-password";

const shape = z.strictObject({ password: z.string().max(1000) });

export const POST = handle("PERM-A20", shape, async ({ password }, request) => {
  const { site, counters } = app();
  if (!site || !counters) return NextResponse.json({ ok: true }); // Switched off (PERM-8).

  const now = new Date();
  const address = addressOf(request);
  const answer = await trySitePassword({ site, counters, address, typed: password, now });
  if (!answer.open) {
    if (answer.waitSeconds === null) return refuse("wrong-password");
    const minutes = Math.ceil(answer.waitSeconds / 60);
    const message = `Too many wrong tries. Wait ${minutes} ${minutes === 1 ? "minute" : "minutes"}, then try again.`;
    return tellToWait("too-many-tries", message, answer.waitSeconds);
  }
  const opened = NextResponse.json({ ok: true });
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol;
  opened.cookies.set(PASS_COOKIE, answer.pass, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: PASS_SECONDS,
    secure: protocol.startsWith("https"),
  });
  return opened;
});
