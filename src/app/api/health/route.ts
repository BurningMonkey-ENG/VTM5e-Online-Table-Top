import { connection, NextResponse } from "next/server";
import { databaseWorks } from "@/server/health";
import { app } from "@/server/running";

/** ARCH-90: yes or no, for everyone. */
export async function GET() {
  await connection();
  const { counters } = app();
  const ok = counters !== null && (await databaseWorks(counters.pool));
  return NextResponse.json(
    { ok },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
