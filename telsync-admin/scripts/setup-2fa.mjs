import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import QRCode from "qrcode";

const FILE = ".env.local";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const env = readFileSync(FILE, "utf8"); // run `pnpm create-admin` first
const email = env.match(/^ADMIN_EMAIL=(.+)$/m)[1];

const secret = [...randomBytes(32)].map((byte) => ALPHABET[byte % 32]).join("");
const uri = `otpauth://totp/${encodeURIComponent(`Telsync:${email}`)}?secret=${secret}&issuer=Telsync`;

const lines = env
  .split("\n")
  .filter((line) => line.trim() && !/^(ADMIN_TOTP_SECRET|SESSION_SECRET)=/.test(line));
lines.push(`ADMIN_TOTP_SECRET=${secret}`);
lines.push(`SESSION_SECRET=${randomBytes(32).toString("hex")}`); // signs out existing sessions
writeFileSync(FILE, lines.join("\n") + "\n", { mode: 0o600 });

console.log(await QRCode.toString(uri, { type: "terminal", small: true }));
console.log(`Scan the QR code in Google Authenticator, or enter this key: ${secret}`);