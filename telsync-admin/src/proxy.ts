import { NextResponse, type NextRequest } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/auth/token";

/** Sends signed-out visitors to /login before any page renders. */
export async function proxy(request: NextRequest) {
  const email = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!email) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = {
  // Everything except the login page and static assets.
  matcher: ["/((?!login$|_next/static|_next/image|icon\\.png$).*)"],
};
