import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { mapCategoryToGiftMood } from '@/lib/affiliates';

function detectPlatform(urlStr: string): 'amazon' | 'flipkart' | 'meesho' {
  const lower = urlStr.toLowerCase();
  if (lower.includes('flipkart') || lower.includes('fkrt')) return 'flipkart';
  if (lower.includes('meesho')) return 'meesho';
  return 'amazon';
}

function titleFromUrlSlug(finalUrl: string): string {
  try {
    const parsed = new URL(finalUrl);
    const segments = parsed.pathname
      .split('/')
      .filter((s) => s.length > 4 && !/^(dp|gp|p|itm|product|s)$/i.test(s));
    const best = segments.sort((a, b) => b.length - a.length)[0];
    if (!best) return '';
    return best
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .slice(0, 90)
      .trim();
  } catch {
    return '';
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, 'users:manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { url } = (await req.json()) as { url?: string };
  const target = url?.trim();
  if (!target || !/^https?:\/\//i.test(target)) {
    return NextResponse.json({ error: 'Valid http/https URL required' }, { status: 400 });
  }

  let finalUrl = target;
  let title = '';
  let imageUrl = '';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(target, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);

    if (res.url) finalUrl = res.url;

    const html = await res.text().catch(() => '');
    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i)?.[1] ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
      '';

    if (
      ogTitle &&
      !/robot|captcha|access denied|attention required|just a moment|error/i.test(ogTitle)
    ) {
      title = ogTitle
        .replace(/\s*[-|:]\s*(Amazon\.in|Flipkart\.com|Meesho).*$/i, '')
        .trim()
        .slice(0, 120);
    }

    const ogImg =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      '';
    if (ogImg && /^https?:\/\//i.test(ogImg)) {
      imageUrl = ogImg;
    }
  } catch {
    // Redirect or HTML fetch blocked/timed out — fall back to URL slug parsing
  }

  if (!title) {
    title = titleFromUrlSlug(finalUrl);
  }

  const platform = detectPlatform(finalUrl);
  const category = mapCategoryToGiftMood(`${title} ${finalUrl}`);

  return NextResponse.json({
    finalUrl,
    title,
    imageUrl: imageUrl || `/images/gifts/${category}.svg`,
    platform,
    category,
  });
}
