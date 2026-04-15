import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. If we are already on the login page, don't do anything.
  // This stops the "Too Many Redirects" loop.
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // 2. For now, let everything else pass through.
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"]
};