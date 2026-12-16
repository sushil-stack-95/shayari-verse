import { CLEAN_SITE_URL, SPICY_SITE_URL } from '../lib/seo';

export async function pingIndexNow(urls: string[], isAdult = false) {
  const key = process.env.INDEXNOW_KEY;
  if (!key || urls.length === 0) return;

  const baseUrl = isAdult ? SPICY_SITE_URL : CLEAN_SITE_URL;
  const host = new URL(baseUrl).hostname;

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${baseUrl}/${key}.txt`,
        urlList: urls.slice(0, 10000),
      }),
    });
    console.log(`[IndexNow] Pinged ${urls.length} URLs for ${host}: ${res.status}`);
  } catch (err) {
    console.error('[IndexNow] Ping failed:', err);
  }
}
