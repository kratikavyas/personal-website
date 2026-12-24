import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "kt_corner_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;

const globalForCorner = globalThis as typeof globalThis & {
  __ktFailedAttempts?: Map<string, number[]>;
  __ktRevokedTokens?: Map<string, number>;
};

const failedAttempts =
  globalForCorner.__ktFailedAttempts ??
  (globalForCorner.__ktFailedAttempts = new Map<string, number[]>());

const revokedTokens =
  globalForCorner.__ktRevokedTokens ??
  (globalForCorner.__ktRevokedTokens = new Map<string, number>());

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function getExpectedPassword(): string | null {
  const pw = process.env.PERSONAL_CORNER_PASSWORD;
  return pw && pw.length > 0 ? pw : null;
}

function getSessionSecret(): string | null {
  const secret = process.env.PERSONAL_CORNER_SESSION_SECRET;
  return secret && secret.length > 0 ? secret : null;
}

export function isCornerConfigured(): boolean {
  return Boolean(getExpectedPassword() && getSessionSecret());
}

export function verifyCornerPassword(submitted: string): boolean {
  const expected = getExpectedPassword();
  if (!expected || !submitted) return false;
  return crypto.timingSafeEqual(sha256(expected), sha256(submitted));
}

function signPayload(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");
}

export function createSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("PERSONAL_CORNER_SESSION_SECRET is not configured");
  }
  const jti = crypto.randomBytes(16).toString("hex");
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `${jti}.${exp}`;
  const sig = signPayload(payload, secret);
  return `${payload}.${sig}`;
}

function pruneRevokedTokens(now: number) {
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) {
      revokedTokens.delete(jti);
    }
  }
}

function parseAndVerifyToken(
  token?: string,
): { jti: string; exp: number } | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [jti, expStr, sig] = parts;
  if (!jti || !expStr || !sig) return null;

  const exp = Number(expStr);
  if (!Number.isFinite(exp)) return null;

  const now = Date.now();
  if (now >= exp) return null;

  const expectedSig = signPayload(`${jti}.${expStr}`, secret);
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  pruneRevokedTokens(now);
  if (revokedTokens.has(jti)) return null;

  return { jti, exp };
}

export function verifySessionToken(token?: string): boolean {
  return parseAndVerifyToken(token) !== null;
}

export function revokeSessionToken(token?: string): void {
  const parsed = parseAndVerifyToken(token);
  if (parsed) {
    revokedTokens.set(parsed.jti, parsed.exp);
  }
}

export async function isCornerAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

function pruneOldAttempts(ip: string, now: number): number[] {
  const recent = (failedAttempts.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length === 0) {
    failedAttempts.delete(ip);
  } else {
    failedAttempts.set(ip, recent);
  }
  return recent;
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = pruneOldAttempts(ip, now);
  return recent.length >= MAX_FAILED_ATTEMPTS;
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const recent = pruneOldAttempts(ip, now);
  recent.push(now);
  failedAttempts.set(ip, recent);
}

export function clearRateLimit(ip: string): void {
  failedAttempts.delete(ip);
}
