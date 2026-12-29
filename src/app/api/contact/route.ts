import { NextResponse } from "next/server";
import { z } from "zod";
import { checkContact } from "@/contact";
import { takeMessage } from "@/server/contact";
import { addressOf, handle } from "@/server/entry";
import { refuse, refuseIncomplete, tellToWait, timeToWait } from "@/server/refusals";
import { app } from "@/server/running";

const shape = z.strictObject({
  id: z.uuid().toLowerCase(),
  topic: z.string().max(100),
  text: z.string().max(100_000), // Longer than the limit of the form, so that people read its sentence.
  email: z.string().max(1_000),
});

export const POST = handle("PERM-A2", shape, async ({ id, ...typed }, request) => {
  const { message, errors } = checkContact(typed);
  if (!message) return refuseIncomplete(Object.values(errors).join(" "));

  const { counters } = app();
  if (!counters) return refuse("not-sent");
  const address = addressOf(request);
  const taken = await takeMessage({ counters, address, id, message, now: new Date() });
  if (taken.kind === "sent") return NextResponse.json({ ok: true });
  if (taken.kind === "other-content") return refuse("other-content");
  if (taken.kind === "not-stored") return refuse("not-sent");
  const sentence = `Your message was not sent, because 5 came from your network within an hour. It is still here. Wait ${timeToWait(taken.seconds)}, then try again.`;
  return tellToWait("too-many-messages", sentence, taken.seconds);
});
