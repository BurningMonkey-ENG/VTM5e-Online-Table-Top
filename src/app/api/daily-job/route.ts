import { type NextRequest, NextResponse } from "next/server";
import { runDailyJob } from "@/server/daily-job";
import { refuse } from "@/server/refusals";
import { app } from "@/server/running";
import { isSame } from "@/server/site-password";

/** ARCH-91, PERM-4: the scheduler of the host asks here once a day, and its secret is the only key. */
export async function GET(request: NextRequest) {
  const { jobSecret, counters, sendMail } = app();
  const given = request.headers.get("authorization") ?? "";
  if (!jobSecret || !isSame(jobSecret, given, `Bearer ${jobSecret}`)) return refuse("wrong-secret");
  try {
    if (!counters) throw new Error("There is no database.");
    const done = await runDailyJob({ pool: counters.pool, sendMail, now: new Date() });
    // DATA-61: numbers only.
    console.log(
      `Daily job: deleted ${done.counters} counters and ${done.messages} messages, sent ${done.forwarded}, ${done.waiting} still wait.`,
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`Daily job: failed, ${error instanceof Error ? error.name : typeof error}`);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
