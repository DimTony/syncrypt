import { parsePhoneNumberFromString } from "libphonenumber-js/max";

/** 15 digits, where the last one is a valid Luhn check digit. */
export function isValidImei(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{15}$/.test(value)) return false;

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = Number(value[i]);
    // Double every second digit (the 2nd, 4th, ... 14th)
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

/**
 * Returns the 10-digit number if it is a valid US landline or mobile number,
 * otherwise null. Accepts "4152007986", "(415) 200-7986", "+1 415 200 7986".
 */
export function normalizeUSPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const phone = parsePhoneNumberFromString(value, {
    defaultCountry: "US",
    extract: false, // the whole string must be a phone number
  });
  if (!phone || phone.ext || phone.country !== "US" || !phone.isValid()) return null;

  // Rejects toll-free (800), premium-rate (900), etc.
  const type = phone.getType();
  if (type !== "FIXED_LINE_OR_MOBILE" && type !== "MOBILE" && type !== "FIXED_LINE") return null;

  return phone.nationalNumber;
}