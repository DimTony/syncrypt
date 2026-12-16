// Creates (or replaces) the admin login in .env.local. Usage: pnpm create-admin
import { randomBytes, scryptSync } from "node:crypto";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const FILE = ".env.local";
const MIN_LENGTH = 8;

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });

async function askHidden(question) {
  process.stdout.write(question);
  muted = true;
  const answer = await rl.question("");
  muted = false;
  process.stdout.write("\n");
  return answer;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const name = (await rl.question("Name: ")).trim();
const email = (await rl.question("Email: ")).trim().toLowerCase();
const password = await askHidden(`Password (at least ${MIN_LENGTH} characters, hidden): `);
const repeat = await askHidden("Repeat password: ");
rl.close();

if (!name || /["'`$\\#]/.test(name)) fail("Enter a name without quotes, $, # or backslashes.");
if (!/^[^\s@"'`$\\#]+@[^\s@"'`$\\#]+$/.test(email)) fail("That email address is not valid.");
if (password.length < MIN_LENGTH) fail(`Use at least ${MIN_LENGTH} characters.`);
if (password !== repeat) fail("The passwords do not match.");

// Must match src/lib/auth/password.ts.
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });

const values = {
  ADMIN_NAME: `"${name}"`,
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD_HASH: `${salt.toString("hex")}:${hash.toString("hex")}`,
  // A new secret also signs out every existing session.
  SESSION_SECRET: randomBytes(32).toString("hex"),
};
const kept = (existsSync(FILE) ? readFileSync(FILE, "utf8").split("\n") : []).filter(
  (line) => line.trim() && !Object.keys(values).some((key) => line.startsWith(`${key}=`)),
);
const lines = [...kept, ...Object.entries(values).map(([key, value]) => `${key}=${value}`)];
writeFileSync(FILE, lines.join("\n") + "\n", { mode: 0o600 });
chmodSync(FILE, 0o600);
console.log(`Saved to ${FILE}. Restart the server, then sign in as ${email}.`);
