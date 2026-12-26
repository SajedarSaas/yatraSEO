import { Resend } from "resend";
import { prisma } from "./prisma";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_EMAIL = process.env.EMAIL_FROM || "YatraSEO <onboarding@resend.dev>";

export async function sendEmail(to: string, subject: string, html: string): Promise<{ sent: boolean; id?: string }> {
  if (!resend) {
    console.log(`[Email skipped - RESEND_API_KEY not set] To: ${to} | Subject: ${subject}`);
    return { sent: false };
  }

  try {
    const res = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });
    return { sent: true, id: res.data?.id };
  } catch (err) {
    console.error("Failed to send email via Resend:", err);
    return { sent: false };
  }
}

export async function sendMagicLinkEmail(email: string, magicUrl: string) {
  return sendEmail(
    email,
    "Sign in to YatraSEO",
    `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
        <h2 style="margin-bottom: 12px;">Sign in to YatraSEO</h2>
        <p style="color: #475569; line-height: 1.5;">Click the button below to sign in to your account. This link expires in 15 minutes.</p>
        <p style="margin: 24px 0;">
          <a href="${magicUrl}" style="background: #0f172a; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Sign in to YatraSEO
          </a>
        </p>
        <p style="color: #94a3b8; font-size: 12px;">If you did not request this email, you can safely ignore it.</p>
      </div>
    `
  );
}

export async function sendNotificationOnce(params: {
  userId: string;
  email: string;
  eventType: string;
  referenceId: string;
  subject: string;
  html: string;
}) {
  const existing = await prisma.notificationLog.findUnique({
    where: {
      userId_eventType_referenceId: {
        userId: params.userId,
        eventType: params.eventType,
        referenceId: params.referenceId,
      },
    },
  });

  if (existing) return { skipped: true };

  await prisma.notificationLog.create({
    data: {
      userId: params.userId,
      eventType: params.eventType,
      referenceId: params.referenceId,
      email: params.email,
    },
  });

  await sendEmail(params.email, params.subject, params.html);
  return { skipped: false };
}
