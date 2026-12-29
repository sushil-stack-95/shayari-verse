import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';
import { CLEAN_SITE_URL } from '@/lib/seo';
import { buildInstagramCaption, publishImageToInstagram } from '@/lib/instagram';

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'shayari:moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const configured = Boolean(process.env.IG_USER_ID && process.env.IG_ACCESS_TOKEN);

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ configured, queue: [] });
  }

  try {
    const queue = await prisma.instagramPostQueue.findMany({
      orderBy: { scheduledFor: 'asc' },
      take: 30,
    });
    return NextResponse.json({ configured, queue });
  } catch {
    return NextResponse.json({ configured, queue: [] });
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json({ error: 'Admin role required' }, { status: 403 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'DATABASE_URL required' }, { status: 400 });
  }

  const body = (await req.json()) as {
    action?: 'schedule' | 'publish_now';
    queueId?: number;
    days?: number;
    postsPerDay?: number;
    isAdult?: boolean;
  };

  if (body.action === 'publish_now' && body.queueId) {
    const item = await prisma.instagramPostQueue.findUnique({
      where: { id: body.queueId },
    });
    if (!item) {
      return NextResponse.json({ error: 'Queue item not found' }, { status: 404 });
    }

    const res = await publishImageToInstagram({
      imageUrl: item.imageUrl,
      caption: item.caption,
    });

    const updated = await prisma.instagramPostQueue.update({
      where: { id: item.id },
      data: res.ok
        ? {
            status: 'PUBLISHED',
            igMediaId: res.igMediaId || null,
            errorMsg: null,
            publishedAt: new Date(),
          }
        : {
            status: 'FAILED',
            errorMsg: res.error || 'Publish failed',
          },
    });

    return NextResponse.json({ ok: res.ok, item: updated, error: res.error });
  }

  const days = Math.min(Math.max(Number(body.days || 7), 1), 30);
  const postsPerDay = Math.min(Math.max(Number(body.postsPerDay || 1), 1), 3);
  const isAdult = Boolean(body.isAdult);
  const totalCount = days * postsPerDay;

  const existingIds = (
    await prisma.instagramPostQueue.findMany({
      select: { shayariId: true },
    })
  ).map((q) => q.shayariId);

  const candidates = await prisma.shayari.findMany({
    where: {
      isAdult,
      status: 'PUBLISHED',
      ...(existingIds.length > 0 ? { id: { notIn: existingIds } } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: totalCount,
  });

  if (candidates.length === 0) {
    return NextResponse.json(
      { error: 'No unqueued shayaris available' },
      { status: 404 }
    );
  }

  const now = new Date();
  const created = [];
  const slotHours = postsPerDay === 1 ? [19] : postsPerDay === 2 ? [10, 19] : [9, 14, 20];

  for (let i = 0; i < candidates.length; i++) {
    const s = candidates[i];
    const dayOffset = Math.floor(i / postsPerDay) + 1;
    const hour = slotHours[i % postsPerDay];
    const sched = new Date(now);
    sched.setDate(sched.getDate() + dayOffset);
    sched.setHours(hour, 0, 0, 0);

    const row = await prisma.instagramPostQueue.create({
      data: {
        shayariId: s.id,
        mediaType: 'IMAGE',
        isAdult: s.isAdult,
        caption: buildInstagramCaption(s),
        imageUrl: `${CLEAN_SITE_URL}/api/ig/card/${s.id}`,
        scheduledFor: sched,
        status: 'PENDING',
      },
    });
    created.push(row);
  }

  return NextResponse.json({ createdCount: created.length, items: created });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = (await req.json()) as { id?: number };
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  await prisma.instagramPostQueue.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
