import type { NextRequest } from "next/server";
import { refuse } from "./refusals";
import { app } from "./running";
import { PASS_COOKIE, passIsGood } from "./site-password";

export const PASSWORD_PAGE = "/site-password";

/** PERM-4: what can be read without the site password. The page of the password stands everywhere. */
const OPEN_TO_READ = new Set([
  "/privacy",
  "/data-retention",
  "/terms",
  "/accessibility",
  "/contact",
  "/api/health",
  "/api/daily-job", // It checks its own secret.
]);
/** PERM-4: the only requests that are taken without it. */
const OPEN_TO_SEND = new Set(["/api/site-password", "/api/contact"]);

export const isOpenToRead = (path: string) => OPEN_TO_READ.has(path);

export function mayEnter(cookies: { get(name: string): { value: string } | undefined }): boolean {
  const { site } = app();
  return !site || passIsGood(site, cookies.get(PASS_COOKIE)?.value, new Date());
}

/** ARCH-11: a page of another site always sends its own origin, or none. */
function isFromOurPage(request: NextRequest): boolean {
  const origin = request.headers.get("origin") ?? "";
  return URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

/** The checks before every request that is not just reading a page. Null: go on. */
export function refuseRequest(request: NextRequest) {
  if (!isFromOurPage(request)) return refuse("wrong-origin");
  const isOpen = OPEN_TO_SEND.has(request.nextUrl.pathname) || mayEnter(request.cookies);
  return isOpen ? null : refuse("site-password");
}
