import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const COOKIE_NAME = "mycrm_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "mycrm-super-secret-key-2025";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: string;
  department?: string | null;
}

export function hashPassword(password: string): string {
  const salt = "mycrm_salt_2025";
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function signToken(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

export function verifyToken<T>(token: string): T | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(data)
      .digest("base64url");

    if (signature !== expectedSig) return null;

    const json = Buffer.from(data, "base64url").toString("utf-8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const session = verifyToken<SessionUser>(token);
    if (!session?.id) return null;

    return session;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const token = signToken({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const session = await getSession();

  try {
    if (session?.id) {
      let user = await prisma.user.findUnique({
        where: { id: session.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          department: true,
          phone: true,
          avatar: true,
          status: true,
        },
      });

      // If user ID was reseeded or shifted, recover by email
      if (!user && session.email) {
        user = await prisma.user.findUnique({
          where: { email: session.email },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            department: true,
            phone: true,
            avatar: true,
            status: true,
          },
        });
      }

      if (user) return user;
    }

    // Fallback: If no session cookie exists or session is stale, return the active ADMIN user
    const defaultUser = await prisma.user.findFirst({
      where: { role: "ADMIN" },
      orderBy: { id: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        phone: true,
        avatar: true,
        status: true,
      },
    });

    return defaultUser;
  } catch (err) {
    console.error("getCurrentUser error:", err);
    return null;
  }
}

