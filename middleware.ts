import { NextRequest, NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@lib/config";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/portal") || pathname.startsWith("/tools") || pathname.startsWith("/soup-kitchen") || pathname.startsWith("/learning") || pathname.startsWith("/communities")) {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    if (!accessToken) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname + search);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*", "/tools/:path*", "/soup-kitchen/:path*", "/learning/:path*", "/communities/:path*"],
};
