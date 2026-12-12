import { getSession, updateSession, clearSession } from "@tanstack/react-start/server";

type AdminSession = { admin?: boolean };

// Built per call: process.env is only populated inside a request.
function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("SESSION_SECRET is not set");
  return {
    password,
    name: "rdx-admin",
    maxAge: 60 * 60 * 24 * 7,
    // SameSite=None so the session also works inside the preview iframe.
    cookie: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
  };
}

async function digest(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Compares fixed-length digests so the check does not leak the secret's length.
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < da.length; i++) diff |= da.charCodeAt(i) ^ db.charCodeAt(i);
  return diff === 0;
}

export async function verifyAdminCredentials(username: string, password: string) {
  const expectedUser = process.env["ADMIN_USERNAME"];
  const expectedPass = process.env["ADMIN_PASSWORD"];
  if (!expectedUser || !expectedPass) return false;
  const [userOk, passOk] = await Promise.all([
    safeEqual(username, expectedUser),
    safeEqual(password, expectedPass),
  ]);
  return userOk && passOk;
}

export async function isAdmin(): Promise<boolean> {
  const session = await getSession<AdminSession>(sessionConfig());
  return session.data.admin === true;
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Unauthorized");
}

export async function startAdminSession() {
  await updateSession<AdminSession>(sessionConfig(), { admin: true });
}

export async function endAdminSession() {
  await clearSession(sessionConfig());
}
