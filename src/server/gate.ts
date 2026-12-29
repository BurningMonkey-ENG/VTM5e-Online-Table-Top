import type { NextRequest } from "next/server";
import { refuse } from "./refusals";
import { app } from "./running";
import { PASS_COOKIE, passIsGood } from "./site-password";

/** PERM-4: the only page and the only request that open without the site password. */
export const PASSWORD_PAGE = "/site-password";
const PASSWORD_REQUEST = "/api/site-password";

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
  const isOpen = request.nextUrl.pathname === PASSWORD_REQUEST || mayEnter(request.cookies);
  return isOpen ? null : refuse("site-password");
}
