import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";

// Must match scripts/create-admin.mjs.
const PARAMS = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

// Checked when the email is unknown, so both failures take equally long.
const DUMMY_HASH = `${"0".repeat(32)}:${"0".repeat(128)}`;

/** `stored` is "<salt hex>:<hash hex>". Pass undefined for an unknown user. */
export async function verifyPassword(password: string, stored: string | undefined) {
  const [salt, hash] = (stored ?? DUMMY_HASH).split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = await new Promise<Buffer>((resolve, reject) =>
    scrypt(password, Buffer.from(salt, "hex"), 64, PARAMS, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );
  return (
    stored !== undefined && actual.length === expected.length && timingSafeEqual(actual, expected)
  );
}
