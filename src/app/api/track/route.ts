import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { id, action } = (await req.json()) as {
      id?: number;
      action?: 'view' | 'copy' | 'share' | 'export';
    };

    if (!id || !action) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: true });
    }

    const field = action === 'view' ? 'viewsCount' : 'sharesCount';

    await prisma.shayari
      .update({
        where: { id },
        data: { [field]: { increment: 1 } },
      })
      .catch(() => null);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
