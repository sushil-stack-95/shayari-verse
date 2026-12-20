import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPasswordResetToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { token, newPassword } = (await req.json()) as {
      token?: string;
      newPassword?: string;
    };

    if (!token || !newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Valid token and password (min 8 chars) are required' },
        { status: 400 }
      );
    }

    const email = verifyPasswordResetToken(token);
    if (!email) {
      return NextResponse.json(
        { error: 'Reset link is invalid or expired' },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'DATABASE_URL not configured' },
        { status: 500 }
      );
    }

    const passwordHash = hashPassword(newPassword);

    await prisma.user.upsert({
      where: { email },
      update: { passwordHash },
      create: {
        email,
        name: 'Vibears Admin',
        passwordHash,
        role: 'ADMIN',
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Could not reset password' },
      { status: 500 }
    );
  }
}
