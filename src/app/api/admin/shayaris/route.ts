import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';
import { FALLBACK_SHAYARIS } from '@/lib/fallback-data';
import { pingIndexNow } from '@/jobs/pingSearchEngines';
import { CLEAN_SITE_URL, SPICY_SITE_URL } from '@/lib/seo';

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      shayaris: FALLBACK_SHAYARIS.map((s) => ({ ...s, status: 'PUBLISHED' })),
    });
  }

  try {
    const shayaris = await prisma.shayari.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({ shayaris });
  } catch {
    return NextResponse.json({
      shayaris: FALLBACK_SHAYARIS.map((s) => ({ ...s, status: 'PUBLISHED' })),
    });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id, status } = (await req.json()) as {
    id?: number;
    status?: 'PUBLISHED' | 'DRAFT';
  };
  if (!id || !status) {
    return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, id, status, simulated: true });
  }

  const updated = await prisma.shayari.update({
    where: { id },
    data: { status },
  });

  if (status === 'PUBLISHED') {
    const baseUrl = updated.isAdult ? SPICY_SITE_URL : CLEAN_SITE_URL;
    void pingIndexNow([`${baseUrl}/shayari/${updated.slug}`], updated.isAdult);
  }

  return NextResponse.json({ shayari: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:delete')) {
    return NextResponse.json(
      { error: 'Admin role required to delete' },
      { status: 403 }
    );
  }

  const { id } = (await req.json()) as { id?: number };
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, id, simulated: true });
  }

  await prisma.shayari.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
