import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { generateDailyShayaris } from '@/jobs/autoGenerateShayari';
import { syncPexelsCategory } from '@/jobs/syncStockMedia';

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

  try {
    const body = (await req.json().catch(() => ({}))) as {
      categorySlug?: string;
      mood?: string;
      isAdult?: boolean;
      count?: number;
      syncQuery?: string;
    };

    if (body.syncQuery && process.env.PEXELS_API_KEY) {
      await syncPexelsCategory(body.syncQuery);
    }

    await generateDailyShayaris({
      categorySlug: body.categorySlug || '2-line-heart-touching-shayari',
      mood: body.mood || 'Heart Touching',
      isAdult: Boolean(body.isAdult),
      count: body.count || 10,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cron execution failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
