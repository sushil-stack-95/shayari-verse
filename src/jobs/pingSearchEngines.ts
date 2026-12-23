import { CLEAN_SITE_URL, SPICY_SITE_URL } from '../lib/seo';

const DEFAULT_INDEXNOW_KEY = 'vibears9f4a2c8e1b7d4e6a';

export async function pingIndexNow(urls: string[], isAdult = false) {
  const key = process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY;
  if (!key || urls.length === 0) return { ok: false, count: 0 };

  const baseUrl = isAdult ? SPICY_SITE_URL : CLEAN_SITE_URL;
  const host = new URL(baseUrl).hostname;
  const urlList = urls.slice(0, 10000);

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${baseUrl}/${key}.txt`,
        urlList,
      }),
    });
    console.log(`[IndexNow] Pinged ${urlList.length} URLs for ${host}: ${res.status}`);
    return { ok: res.ok, status: res.status, count: urlList.length };
  } catch (err) {
    console.error('[IndexNow] Ping failed:', err);
    return { ok: false, count: urlList.length };
  }
}
