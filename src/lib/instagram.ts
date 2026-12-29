import { CLEAN_SITE_URL, SPICY_SITE_URL } from './seo';

export function buildInstagramCaption(item: {
  slug: string;
  textHindi: string;
  textHinglish: string;
  mood: string;
  isAdult: boolean;
}): string {
  const baseUrl = item.isAdult ? SPICY_SITE_URL : CLEAN_SITE_URL;
  const tags = item.isAdult
    ? '#spicyshayari #18plusshayari #flirtyshayari #hindishayari #couplequotes #latenightshayari #vibears'
    : '#hindishayari #shayari #loveshayari #shayarireels #whatsappstatus #hinglishshayari #vibears';

  return `${item.textHindi}\n\n${item.textHinglish}\n\n✨ Apni photo par aisi HD Shayari & 10s Reel banayein (100% Free):\n🔗 ${baseUrl}/shayari/${item.slug}\n\n${tags}`;
}

export async function publishImageToInstagram(params: {
  imageUrl: string;
  caption: string;
  igUserId?: string;
  accessToken?: string;
}): Promise<{ ok: boolean; igMediaId?: string; error?: string }> {
  const igUserId = params.igUserId || process.env.IG_USER_ID;
  const accessToken = params.accessToken || process.env.IG_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    return {
      ok: false,
      error: 'IG_USER_ID or IG_ACCESS_TOKEN not configured in server .env',
    };
  }

  try {
    // Step 1: Create media container
    const createRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: params.imageUrl,
          caption: params.caption,
          access_token: accessToken,
        }),
      }
    );

    const createData = (await createRes.json()) as {
      id?: string;
      error?: { message?: string };
    };

    if (!createRes.ok || !createData.id) {
      return {
        ok: false,
        error: createData.error?.message || `Container error (${createRes.status})`,
      };
    }

    // Step 2: Publish container
    const pubRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media_publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: createData.id,
          access_token: accessToken,
        }),
      }
    );

    const pubData = (await pubRes.json()) as {
      id?: string;
      error?: { message?: string };
    };

    if (!pubRes.ok || !pubData.id) {
      return {
        ok: false,
        error: pubData.error?.message || `Publish error (${pubRes.status})`,
      };
    }

    return { ok: true, igMediaId: pubData.id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Instagram Graph API request failed',
    };
  }
}
