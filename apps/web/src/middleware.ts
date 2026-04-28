import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Forwards the request path so server components (e.g. global footer) can skip
 * rendering on routes that already include a full-width footer in `children`.
 */
export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  /** All non-static routes (including `/`) so `x-pathname` is always set for document requests. */
  matcher: ["/:path*"],
};
