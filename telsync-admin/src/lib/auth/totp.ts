import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function decodeBase32(secret: string) {
  const bits = [...secret].map((c) => ALPHABET.indexOf(c).toString(2).padStart(5, "0")).join("");
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
}

function codeAt(secret: string, step: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hmac = createHmac("sha1", decodeBase32(secret)).update(counter).digest();
  const offset = hmac[19] & 15;
  return String((hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

// Stops a code from being used twice. With several server instances, keep this in your database.
let lastUsedStep = 0;

export function verifyTotp(code: string) {
  const secret = process.env.ADMIN_TOTP_SECRET;
  if (!secret) throw new Error("2FA is not set up. Run `node scripts/setup-2fa.mjs`.");
  if (!/^\d{6}$/.test(code)) return false;

  const now = Math.floor(Date.now() / 30_000);
  // Allow one 30-second step either side for clock drift.
  for (const step of [now - 1, now, now + 1]) {
    if (step > lastUsedStep && timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(code))) {
      lastUsedStep = step;
      return true;
    }
  }
  return false;
}