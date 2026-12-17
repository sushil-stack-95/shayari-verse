import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';
import { setMemoryShowSpicyLink } from '@/app/api/settings/route';

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { showSpicyLink } = (await req.json()) as { showSpicyLink?: boolean };
  if (typeof showSpicyLink !== 'boolean') {
    return NextResponse.json(
      { error: 'showSpicyLink boolean is required' },
      { status: 400 }
    );
  }

  setMemoryShowSpicyLink(showSpicyLink);

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ showSpicyLink, simulated: true });
  }

  await prisma.siteStat.upsert({
    where: { key: 'show_spicy_link' },
    update: { count: showSpicyLink ? 1 : 0 },
    create: { key: 'show_spicy_link', count: showSpicyLink ? 1 : 0 },
  });

  return NextResponse.json({ showSpicyLink });
}
