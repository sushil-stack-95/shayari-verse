import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';
import { publishImageToInstagram } from '@/lib/instagram';

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const cronSecret = process.env.CRON_SECRET;
  const isCronAuthorized =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  if (!isCronAuthorized) {
    const session = await getCurrentSession();
    if (!session || !hasPermission(session.role, 'cron:run')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: 'DATABASE_URL missing' }, { status: 400 });
  }

  const dueItems = await prisma.instagramPostQueue.findMany({
    where: {
      status: 'PENDING',
      scheduledFor: { lte: new Date() },
    },
    orderBy: { scheduledFor: 'asc' },
    take: 5,
  });

  const results = [];
  for (const item of dueItems) {
    const res = await publishImageToInstagram({
      imageUrl: item.imageUrl,
      caption: item.caption,
    });

    await prisma.instagramPostQueue.update({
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

    results.push({ id: item.id, ok: res.ok, igMediaId: res.igMediaId, error: res.error });
  }

  return NextResponse.json({ processed: results.length, results });
}
