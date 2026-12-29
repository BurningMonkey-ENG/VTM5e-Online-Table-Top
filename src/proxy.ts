import { type NextRequest, NextResponse } from "next/server";
import { isOpenToRead, mayEnter, PASSWORD_PAGE, refuseRequest } from "@/server/gate";

/**
 * PERM-3, PERM-4: everything is closed until the site password was entered, also addresses that do
 * not exist and pages that are not written yet.
 */
export function proxy(request: NextRequest) {
  const isReading = request.method === "GET" || request.method === "HEAD";
  if (!isReading) return refuseRequest(request) ?? NextResponse.next();

  const isPasswordPage = request.nextUrl.pathname === PASSWORD_PAGE;
  if (mayEnter(request.cookies)) {
    return isPasswordPage ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }
  if (isOpenToRead(request.nextUrl.pathname)) return NextResponse.next();
  // PERM-5: the address stays as it is, so after the password the same address opens.
  return NextResponse.rewrite(new URL(PASSWORD_PAGE, request.url));
}

export const config = {
  // Styles, fonts, drawings and code of pages. They hold nothing that is not in the repository.
  matcher: "/((?!_next/static/).*)",
};
