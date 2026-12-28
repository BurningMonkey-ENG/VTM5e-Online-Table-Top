import { NextResponse } from "next/server";
import { z } from "zod";
import { count } from "@/count";
import { drawFaces } from "@/server/chance";
import { countRoll } from "@/server/counters";
import { addressOf, handle } from "@/server/entry";
import { tellToWait } from "@/server/refusals";
import { app } from "@/server/running";

/** 30 dice and a modifier of 10 (DICE-15). */
const shape = z.strictObject({ dice: z.int().min(1).max(40) });

/** ARCH-3: throws dice for the tray and keeps nothing of them. */
export const POST = handle("PERM-A3", shape, async ({ dice }, request) => {
  const { counters } = app();
  const wait = counters && (await countRoll(counters, addressOf(request), new Date()));
  if (wait) {
    const message = `Too many rolls in a short time. Nothing was rolled. Wait ${count(wait, "second")}, then roll again.`;
    return tellToWait("too-many-rolls", message, wait);
  }
  return NextResponse.json({ faces: drawFaces(dice) });
});
