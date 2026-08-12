import { auth } from "@/auth";
import { NextResponse } from "next/server";

// Routes that require a signed-in session. The session is created only after
// the Google DLSU check in the signIn callback (src/auth.ts), so having any
// session here already implies a verified @dlsu.edu.ph account.
//
// Everything else in the app is public by intention:
//   /            landing / sign-in
//   /error       informational error page
//   /api/auth/*  NextAuth handler (the sign-in flow itself)
//   /icon.svg    favicon
const AUTHENTICATED_PREFIXES = ["/success", "/api/discord", "/admin"];

function requiresAuth(pathname: string): boolean {
  return AUTHENTICATED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}

export default auth((req) => {
  if (requiresAuth(req.nextUrl.pathname) && !req.auth) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
});

export const config = {
  // Exclude static assets and the NextAuth handler from middleware to avoid
  // the extra work per request and to keep the sign-in flow itself public.
  matcher: [
    "/((?!api/auth|_next/static|_next/image|icon.svg|favicon.ico).*)",
  ],
};
