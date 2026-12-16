import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "telsync_session";

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short. Run `pnpm create-admin`.");
  }
  return new TextEncoder().encode(secret);
}

export function signSession(email: string, maxAgeSeconds: number) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + maxAgeSeconds)
    .sign(secretKey());
}

/** Returns the signed-in email, or null if the token is missing, forged or expired. */
export async function readSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const key = secretKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
