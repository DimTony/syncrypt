"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "./password";
import { createSession, deleteSession } from "./session";
import { findUserByEmail } from "./users";
import { verifyTotp } from "./totp";

export async function login(formData: FormData): Promise<{ error?: string }> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length > 1024
  ) {
    return { error: "Incorrect email or password" };
  }

  const user = await findUserByEmail(email);
  const valid = await verifyPassword(password, user?.passwordHash);
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!user || !valid || !verifyTotp(code)) {
    return { error: "Incorrect email, password or code" };
  }

  await createSession(user.email, formData.get("remember") === "on");
  return {};
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
