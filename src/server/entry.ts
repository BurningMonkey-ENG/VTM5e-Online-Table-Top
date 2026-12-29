import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";
import { mayEnter, PASSWORD_PAGE, refuseRequest } from "./gate";
import { isAllowed } from "./permissions";
import { failUnexpectedly, refuse } from "./refusals";
import { app } from "./running";

/** More than the longest text of any form. Reading JSON of many megabytes stops the server (PERM-6). */
const MOST_BYTES = 256 * 1024;

async function readJson(request: NextRequest): Promise<unknown> {
  const parts: Uint8Array[] = [];
  let bytes = 0;
  for await (const part of request.body ?? []) {
    bytes += part.length;
    if (bytes > MOST_BYTES) return undefined;
    parts.push(part);
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}

/**
 * ARCH-4: the one way in for requests that change something or roll. `action` is the id of a row in
 * docs/spec/permissions.md. src/proxy.ts has checked the site password before, and this checks it
 * again, because Next.js does not count its proxy as a boundary.
 */
export function handle<Body>(
  action: string,
  shape: z.ZodType<Body>,
  run: (body: Body, request: NextRequest) => Promise<NextResponse>,
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const refusal = refuseRequest(request);
      if (refusal) return refusal;
      if (!isAllowed("visitor", action)) return refuse("not-allowed");
      const body = shape.safeParse(await readJson(request).catch(() => undefined));
      return body.success ? await run(body.data, request) : refuse("bad-request");
    } catch (error) {
      return failUnexpectedly(action, error);
    }
  };
}

/** ARCH-4: the same for a page. Every page calls it first. */
export async function openPage(action: string) {
  if (!mayEnter(await cookies()) || !isAllowed("visitor", action)) redirect(PASSWORD_PAGE);
}

/** ARCH-4: the same for a page that PERM-4 opens. src/server/gate.ts lists its address. */
export function openPublicPage(action: string) {
  if (!isAllowed("visitor", action)) redirect(PASSWORD_PAGE);
}

/** Without the setting, all visitors share one limit. A header that nobody checks could be made up. */
export function addressOf(request: NextRequest): string {
  const { addressHeader } = app();
  return (addressHeader && request.headers.get(addressHeader)) || "unknown";
}
