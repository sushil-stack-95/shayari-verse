import crypto from 'crypto';
import { GoogleGenAI, Type } from '@google/genai';
import { PrismaClient } from '@prisma/client';
import slugify from 'slugify';
import { pingIndexNow } from './pingSearchEngines';
import { CLEAN_SITE_URL, SPICY_SITE_URL } from '../lib/seo';

const prisma = new PrismaClient();

interface GeneratedShayari {
  textHindi: string;
  textHinglish: string;
  lineCount: number;
  shortTitle: string;
}

async function generateWithLLM(prompt: string): Promise<GeneratedShayari[]> {
  if (process.env.OPENROUTER_API_KEY) {
    const model = process.env.OPENROUTER_MODEL || 'google/gemini-3.8-flash';
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': CLEAN_SITE_URL,
        'X-Title': 'Vibears Shayari',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content:
              'You are a Hindi & Hinglish shayari writer. Return ONLY valid JSON: an array of objects with keys "textHindi", "textHinglish", "lineCount" (number), and "shortTitle" (string). Do not wrap in markdown.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter API error (${res.status}): ${errText}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content?.trim() || '[]';
    const cleaned = raw.replace(/^```json\s*|\s*```$/g, '');
    const parsed = JSON.parse(cleaned) as
      | GeneratedShayari[]
      | { shayaris?: GeneratedShayari[]; items?: GeneratedShayari[] };

    if (Array.isArray(parsed)) return parsed;
    return parsed.shayaris || parsed.items || [];
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Set OPENROUTER_API_KEY or GEMINI_API_KEY in .env');
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            textHindi: { type: Type.STRING },
            textHinglish: { type: Type.STRING },
            lineCount: { type: Type.INTEGER },
            shortTitle: { type: Type.STRING },
          },
          required: ['textHindi', 'textHinglish', 'lineCount', 'shortTitle'],
        },
      },
    },
  });

  return JSON.parse(response.text || '[]') as GeneratedShayari[];
}

export async function generateDailyShayaris({
  categorySlug,
  mood,
  isAdult = false,
  count = 15,
}: {
  categorySlug: string;
  mood: string;
  isAdult?: boolean;
  count?: number;
}) {
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
  });
  if (!category) throw new Error(`Category ${categorySlug} not found`);

  const toneInstruction = isAdult
    ? 'Witty, naughty, double-meaning 18+ romantic/flirty shayari in Hindi/Hinglish (avoid extreme abusive slurs).'
    : 'Heart-touching, emotional, clean, and relatable shayari suitable for WhatsApp status and Instagram reels.';

  const prompt = `
    Generate ${count} unique, non-cliché ${mood} shayaris for the category "${category.name}".
    Tone: ${toneInstruction}
    Rules:
    1. Provide both Devanagari Hindi (textHindi) and natural Roman Hinglish (textHinglish).
    2. Mix between 2-line, 4-line, and 6-line shayaris (separated by \n) with accurate lineCount (2, 4, or 6).
    3. Avoid repetitive clichés like "dil / manzil" or "pyaar / izhaar".
    4. Return JSON array (or {"shayaris": [...]}) with keys: textHindi, textHinglish, lineCount, shortTitle.
  `;

  const generatedList = await generateWithLLM(prompt);
  const newUrls: string[] = [];
  const baseUrl = isAdult ? SPICY_SITE_URL : CLEAN_SITE_URL;

  for (const item of generatedList) {
    const normalized = item.textHinglish
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    if (!normalized) continue;

    const contentHash = crypto
      .createHash('sha256')
      .update(normalized)
      .digest('hex');

    const exists = await prisma.shayari.findUnique({
      where: { contentHash },
      select: { id: true },
    });
    if (exists) continue;

    let defaultBgUrl: string | null = null;
    if (!isAdult) {
      const cachedMedia = await prisma.stockMediaCache.findFirst({
        where: { query: category.pexelsQuery, mediaType: 'IMAGE' },
      });
      defaultBgUrl = cachedMedia?.url || null;
    }

    const baseSlug =
      slugify(item.shortTitle || 'shayari', { lower: true, strict: true }) ||
      'shayari';
    const uniqueSlug = `${baseSlug}-${crypto.randomUUID().slice(0, 6)}`;

    await prisma.shayari.create({
      data: {
        slug: uniqueSlug,
        contentHash,
        textHindi: item.textHindi.trim(),
        textHinglish: item.textHinglish.trim(),
        lineCount: item.lineCount || 2,
        mood,
        isAdult,
        status: 'PUBLISHED',
        defaultBgUrl,
        categories: {
          create: [{ categoryId: category.id }],
        },
      },
    });

    newUrls.push(`${baseUrl}/shayari/${uniqueSlug}`);
  }

  if (newUrls.length > 0) {
    newUrls.push(`${baseUrl}/${categorySlug}`);
    await pingIndexNow(newUrls, isAdult);
  }

  console.log(
    `[Cron] Inserted ${newUrls.length > 0 ? newUrls.length - 1 : 0}/${count} new shayaris into ${categorySlug}`
  );
}
