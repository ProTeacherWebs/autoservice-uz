import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";
import { getDb, type Database } from "@/db";

export const ADMIN_COOKIE_NAME = "vektor_admin_session";

function getJwtSecretBytes(): Uint8Array {
  const secret =
    process.env.ADMIN_JWT_SECRET?.trim() ||
    "vektor-dev-fallback-jwt-secret-32chars";
  return new TextEncoder().encode(secret);
}

function safeCompare(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) {
    timingSafeEqual(aBuf, aBuf);
    return false;
  }
  return timingSafeEqual(aBuf, bBuf);
}

export function verifyAdminCredentials(
  username: string,
  password: string,
): boolean {
  const expectedUser = process.env.ADMIN_USERNAME?.trim() || "admin";
  const expectedPass =
    process.env.ADMIN_PASSWORD?.trim() || "vektor-admin-2026";
  return (
    safeCompare(username.trim(), expectedUser) &&
    safeCompare(password, expectedPass)
  );
}

export async function createAdminToken(username: string): Promise<string> {
  return new SignJWT({ username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretBytes());
}

export async function verifyAdminToken(
  token: string,
): Promise<{ username: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (payload.role !== "admin" || typeof payload.username !== "string") {
      return null;
    }
    return { username: payload.username };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{
  username: string;
} | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function requireAdmin(): Promise<
  | { session: { username: string }; error: null }
  | { session: null; error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Требуется авторизация администратора" },
        { status: 401 },
      ),
    };
  }
  return { session, error: null };
}

export async function requireAdminAndDb(): Promise<
  | { session: { username: string }; db: Database; error: null }
  | { session: null; db: null; error: NextResponse }
> {
  const auth = await requireAdmin();
  if (auth.error) {
    return { session: null, db: null, error: auth.error };
  }
  const db = getDb();
  if (!db) {
    return {
      session: null,
      db: null,
      error: NextResponse.json(
        { error: "База данных Neon не настроена" },
        { status: 503 },
      ),
    };
  }
  return { session: auth.session, db, error: null };
}

export function parsePositiveId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}
