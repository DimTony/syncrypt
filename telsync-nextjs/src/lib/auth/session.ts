import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { readSession, SESSION_COOKIE, signSession } from "./token";
import { findUserByEmail } from "./users";

const EIGHT_HOURS = 60 * 60 * 8;
const SEVEN_DAYS = 60 * 60 * 24 * 7;

export async function createSession(email: string, remember: boolean) {
  const maxAge = remember ? SEVEN_DAYS : EIGHT_HOURS;
  (await cookies()).set(SESSION_COOKIE, await signSession(email, maxAge), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Without "Remember me" the cookie also disappears when the browser closes.
    ...(remember && { maxAge }),
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Returns the signed-in admin or redirects to /login.
 * Call it in every page, server action and route handler that touches real data.
 */
/** Returns the signed-in admin, or null. */
export const getAdmin = cache(async () => {
  const email = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  const user = email ? await findUserByEmail(email) : null;
  return user && { name: user.name, email: user.email };
});

export const requireAdmin = cache(async () => {
  const user = await getAdmin();
  if (!user) redirect("/login");
  return user;
});
