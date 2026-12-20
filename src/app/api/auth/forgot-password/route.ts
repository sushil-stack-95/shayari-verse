import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signPasswordResetToken } from '@/lib/auth';
import { CLEAN_SITE_URL } from '@/lib/seo';

export async function POST(req: NextRequest) {
  try {
    const { email } = (await req.json()) as { email?: string };
    const cleanEmail = email?.trim().toLowerCase();
    if (!cleanEmail) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    let userExists = false;
    if (process.env.DATABASE_URL) {
      const dbUser = await prisma.user
        .findUnique({ where: { email: cleanEmail }, select: { id: true } })
        .catch(() => null);
      if (dbUser) userExists = true;
    }

    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    if (
      cleanEmail === adminEmail ||
      cleanEmail === 'support@sushilkumar.tech'
    ) {
      userExists = true;
    }

    if (!userExists) {
      // Always return ok to prevent email enumeration
      return NextResponse.json({ ok: true });
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return NextResponse.json(
        { error: 'RESEND_API_KEY is not configured on the server' },
        { status: 500 }
      );
    }

    const token = signPasswordResetToken(cleanEmail);
    const resetUrl = `${CLEAN_SITE_URL}/admin?reset_token=${encodeURIComponent(token)}`;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      'Vibears Admin <support@sushilkumar.tech>';

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [cleanEmail],
        subject: 'Reset your Vibears Admin Password',
        html: `
          <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #0d0d14; color: #f4f4f5; border-radius: 16px;">
            <h2 style="margin-top: 0; color: #ffffff;">Vibears Admin Password Reset</h2>
            <p style="color: #d4d4d8; line-height: 1.6;">
              Click the button below to reset your password for <strong>${cleanEmail}</strong>. This link expires in 15 minutes.
            </p>
            <p style="margin: 24px 0;">
              <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(90deg, #f43f5e, #c026d3); color: #ffffff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: bold;">
                Reset Password
              </a>
            </p>
            <p style="font-size: 12px; color: #71717a;">
              If you did not request this, you can safely ignore this email.
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Resend failed: ${errText}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
