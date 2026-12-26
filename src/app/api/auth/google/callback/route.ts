import { NextRequest, NextResponse } from "next/server";
import { ensureUserInitialized, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(`${appUrl}/login?error=google_auth_failed`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(`${appUrl}/login?error=google_token_error`);
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();
    if (!profile.email) {
      return NextResponse.redirect(`${appUrl}/login?error=google_no_email`);
    }

    const user = await ensureUserInitialized(profile.email, profile.name, profile.id, profile.picture);
    if (user.suspended) {
      return NextResponse.redirect(`${appUrl}/login?error=suspended`);
    }

    await setSessionCookie(user.id);
    const hasProject = await prisma.project.findUnique({ where: { userId: user.id } });
    return NextResponse.redirect(`${appUrl}${hasProject ? "/dashboard" : "/onboarding"}`);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(`${appUrl}/login?error=google_callback_error`);
  }
}
