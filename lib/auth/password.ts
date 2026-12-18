import "server-only";

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** Hash a password with Node's built-in scrypt (salt:hash). */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

/** Constant-time password verification. */
export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const key = Buffer.from(keyHex, "hex");
    return derived.length === key.length && timingSafeEqual(derived, key);
  } catch {
    return false;
  }
}

/** Validates strong password: at least 8 chars, contains a letter and a number. */
export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Za-z\u0600-\u06FF]/.test(password) && /\d/.test(password);
}
