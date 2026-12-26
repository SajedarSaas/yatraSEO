import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureUserInitialized, setSessionCookie } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!token) {
    return NextResponse.redirect(`${appUrl}/login?error=missing_token`);
  }

  const record = await prisma.magicLinkToken.findUnique({ where: { token } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return NextResponse.redirect(`${appUrl}/login?error=expired_token`);
  }

  await prisma.magicLinkToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  const user = await ensureUserInitialized(record.email);
  if (user.suspended) {
    return NextResponse.redirect(`${appUrl}/login?error=suspended`);
  }

  await setSessionCookie(user.id);
  const dest = (await prisma.project.findUnique({ where: { userId: user.id } }))
    ? "/dashboard"
    : "/onboarding";

  return NextResponse.redirect(`${appUrl}${dest}`);
}
