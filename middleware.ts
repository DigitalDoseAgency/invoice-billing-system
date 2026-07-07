import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "dd_session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Skip static assets, APIs, and public files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // 2. Define routes
  const isAuthPage = pathname.startsWith("/auth");
  const isPublicInvoice = pathname.startsWith("/invoices/");

  // 3. Get and verify session cookie
  const sessionCookie = request.cookies.get(COOKIE_NAME)?.value;
  let hasValidSession = false;

  if (sessionCookie) {
    const secret = process.env.SESSION_SECRET;
    if (secret) {
      try {
        const encodedKey = new TextEncoder().encode(secret);
        await jwtVerify(sessionCookie, encodedKey, {
          algorithms: ["HS256"],
        });
        hasValidSession = true;
      } catch (err) {
        // Invalid session token
      }
    }
  }

  // 4. Redirects
  // If not logged in and trying to access a private page, redirect to /auth
  if (!hasValidSession && !isAuthPage && !isPublicInvoice) {
    const loginUrl = new URL("/auth", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If logged in and trying to access auth page, redirect to / (dashboard home)
  if (hasValidSession && isAuthPage) {
    const dashboardUrl = new URL("/", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - logo.png, signature.png (or any public assets)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)",
  ],
};
