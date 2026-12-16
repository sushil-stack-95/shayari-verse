import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import type { UserRole } from '@/lib/rbac';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    let userRecord: { id: number; email: string; role: UserRole } | null = null;

    if (process.env.DATABASE_URL) {
      try {
        const dbUser = await prisma.user.findUnique({ where: { email } });
        if (dbUser && verifyPassword(password, dbUser.passwordHash)) {
          userRecord = {
            id: dbUser.id,
            email: dbUser.email,
            role: dbUser.role as UserRole,
          };
        }
      } catch {
        // Fallback to env admin below if DB is not yet migrated
      }
    }

    if (
      !userRecord &&
      process.env.ADMIN_EMAIL &&
      process.env.ADMIN_PASSWORD &&
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      userRecord = { id: 1, email, role: 'ADMIN' };
    }

    if (!userRecord) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
    });

    const res = NextResponse.json({ user: userRecord });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
