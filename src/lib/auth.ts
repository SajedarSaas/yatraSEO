import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const COOKIE_NAME = "yatraseo_session";

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "dev-auth-secret-change-in-production-32chars";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = await signSessionToken(userId);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const userId = await verifySessionToken(token);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      project: true,
    },
  });

  if (!user || user.suspended) return null;
  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export function isAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

export async function ensureUserInitialized(email: string, name?: string | null, googleId?: string | null, image?: string | null) {
  const normalizedEmail = email.trim().toLowerCase();
  const shouldBeAdmin = isAdminEmail(normalizedEmail);

  let user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        name: name || normalizedEmail.split("@")[0],
        googleId: googleId || null,
        image: image || null,
        role: shouldBeAdmin ? "admin" : "user",
        subscription: {
          create: {
            plan: "free",
            status: "active",
            monthlyCredits: 3,
          },
        },
        creditLedger: {
          create: {
            delta: 3,
            balanceAfter: 3,
            reason: "Welcome starter credits",
            referenceId: "signup",
          },
        },
      },
    });
  } else {
    const updates: Record<string, unknown> = {};
    if (googleId && !user.googleId) updates.googleId = googleId;
    if (name && !user.name) updates.name = name;
    if (image && !user.image) updates.image = image;
    if (shouldBeAdmin && user.role !== "admin") updates.role = "admin";
    if (Object.keys(updates).length > 0) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: updates,
      });
    }
  }

  return user;
}
