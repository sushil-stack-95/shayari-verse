import fs from 'fs';
import path from 'path';
import slugify from 'slugify';
import { FALLBACK_CATEGORIES, type ShayariItem } from '../src/lib/fallback-data';

const TARGET_PER_CATEGORY = 100;
const BATCH_SIZE = 50;

interface RawGenItem {
  textHindi: string;
  textHinglish: string;
  lineCount?: number;
  shortTitle?: string;
}

async function fetchBatch(
  categorySlug: string,
  categoryName: string,
  isAdult: boolean,
  batchNum: number,
  count: number
): Promise<RawGenItem[]> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY missing in .env');

  const model = process.env.OPENROUTER_MODEL || 'google/gemini-3.8-flash';
  const isBirthday = categorySlug.includes('birthday');
  const isChristmas = categorySlug.includes('christmas');
  const isNewYear = categorySlug.includes('new-year');
  const isLohri = categorySlug.includes('lohri');
  const isRepublic = categorySlug.includes('republic-day');
  const isValentine = categorySlug.includes('valentine');
  const isPoem = categorySlug === 'hindi-poems-kavita-shayari';
  const isMultiLine = [
    'zindagi-haqeeqat-shayari-hindi',
    'one-sided-love-shayari-hindi',
    'intimate-midnight-cravings-18-plus',
  ].includes(categorySlug);

  const tone = isBirthday
    ? isAdult
      ? 'Bold, flirty, sensual, and naughty 18+ Happy Birthday wishes & shayari quotes in Hindi/Hinglish tailored specifically to the relationship in the category name.'
      : 'Warm, heart-touching, joyful, and memorable Happy Birthday wishes & shayari quotes in Hindi/Hinglish tailored specifically to the relationship in the category name.'
    : isChristmas
      ? isAdult
        ? 'Naughty, flirty, cozy winter-night, and bold 18+ Merry Christmas wishes & shayari in Hindi/Hinglish (playful Santa, mistletoe, winter warmth, couple teasing; no hate speech).'
        : 'Joyful, heartwarming, festive Merry Christmas wishes, Santa/winter magic, and shayari in Hindi/Hinglish for family, friends, and loved ones.'
      : isNewYear
        ? isAdult
          ? 'Bold, sensual, teasing, midnight party & champagne 18+ Happy New Year wishes & shayari in Hindi/Hinglish for couples/partners.'
          : 'Uplifting, celebratory, hopeful, and heart-touching Happy New Year wishes, new beginnings, and shayari in Hindi/Hinglish.'
        : isLohri
          ? 'Joyful, festive Happy Lohri & Makar Sankranti wishes (bonfire, til-gud, kites, warmth) in Hindi/Hinglish.'
          : isRepublic
            ? 'Proud, inspiring 26 January Happy Republic Day patriotic (Desh Bhakti) shayari & quotes in Hindi/Hinglish.'
            : isValentine
              ? isAdult
                ? 'Sensual, flirty, passionate 18+ Valentine Week, Rose Day, Kiss Day & intimate romance shayari in Hindi/Hinglish for couples.'
                : 'Deeply romantic, sweet, heart-touching Valentine Week, Rose Day, Propose Day & Love shayari in Hindi/Hinglish.'
              : isAdult
          ? 'Extra bold, passionate, sensual, teasing, and naughty 18+ Hindi/Hinglish shayari for adults (keep it playfully explicit/double-meaning and romantic, no hate speech).'
          : isPoem
            ? 'Soulful, rhythmic, emotional 6 to 10 line Hindi & Hinglish poems/nazms.'
            : 'Original, heart-touching, crisp, relatable Hindi/Hinglish shayari for WhatsApp Status & Reels.';

  const lineRule = isPoem
    ? 'Each item MUST have "textHindi" (Devanagari Hindi, 6 to 10 lines separated by \\n), "textHinglish" (Roman Hinglish, 6 to 10 lines separated by \\n), "lineCount" (between 6 and 10), and "shortTitle" (3-5 English/Hinglish words).'
    : isMultiLine
      ? 'Each item MUST vary between 2, 4, and 6 lines (mix of 2-line, 4-line, and 6-line shayaris separated by \\n) in both "textHindi" and "textHinglish", with accurate "lineCount" (2, 4, or 6) and "shortTitle" (3-5 English/Hinglish words).'
      : 'Each item must have "textHindi" (Devanagari Hindi, 2 to 4 lines separated by \\n), "textHinglish" (Roman Hinglish, 2 to 4 lines separated by \\n), "lineCount" (2 or 4), and "shortTitle" (3-5 English/Hinglish words).';

  const prompt = `Generate ${count} completely unique, fresh ${categoryName} items (Batch #${batchNum}).
Tone: ${tone}
Rules:
1. ${lineRule}
2. Avoid repeating common clichés.
3. Return ONLY a JSON object: {"items": [...]}.`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://shayari.vibears.in',
      'X-Title': 'Vibears Shayari Seeder',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content:
            'You are a master Hindi & Hinglish poet. Output strictly valid JSON {"items": [...]} with no markdown.',
        },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.95,
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content?.trim() || '{"items":[]}';
  const cleaned = raw.replace(/^```json\s*|\s*```$/g, '');
  const parsed = JSON.parse(cleaned) as { items?: RawGenItem[]; shayaris?: RawGenItem[] } | RawGenItem[];
  if (Array.isArray(parsed)) return parsed;
  return parsed.items || parsed.shayaris || [];
}

async function main() {
  const outPath = path.join(process.cwd(), 'src', 'data', 'initial-shayaris.json');
  let existing: ShayariItem[] = [];
  try {
    existing = JSON.parse(fs.readFileSync(outPath, 'utf8')) as ShayariItem[];
  } catch {
    existing = [];
  }

  const seenNormalized = new Set(
    existing.map((s) => s.textHinglish.toLowerCase().replace(/[^a-z0-9]/g, ''))
  );
  let nextId = existing.reduce((m, s) => Math.max(m, s.id), 0) + 1;

  for (const cat of FALLBACK_CATEGORIES) {
    const currentCount = existing.filter((s) => s.categorySlug === cat.slug).length;
    if (currentCount >= TARGET_PER_CATEGORY) {
      console.log(`[Skip] ${cat.slug} already has ${currentCount} shayaris.`);
      continue;
    }

    let needed = TARGET_PER_CATEGORY - currentCount;
    let batchNum = 1;
    let retries = 0;
    const catBatchSize =
      cat.slug === 'hindi-poems-kavita-shayari'
        ? 20
        : [
              'zindagi-haqeeqat-shayari-hindi',
              'one-sided-love-shayari-hindi',
              'intimate-midnight-cravings-18-plus',
            ].includes(cat.slug)
          ? 35
          : BATCH_SIZE;

    while (needed > 0 && retries < 6) {
      const reqCount = Math.min(catBatchSize, needed + 3);
      console.log(
        `[Generating] ${cat.slug}: batch ${batchNum} (need ${needed} more)...`
      );
      try {
        const items = await fetchBatch(
          cat.slug,
          cat.name,
          cat.isAdult,
          batchNum,
          reqCount
        );
        let addedInBatch = 0;

        for (const item of items) {
          if (needed <= 0) break;
          if (!item.textHindi || !item.textHinglish) continue;
          const norm = item.textHinglish.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (!norm || seenNormalized.has(norm)) continue;

          seenNormalized.add(norm);
          const baseSlug =
            slugify(item.shortTitle || cat.slug, { lower: true, strict: true }) ||
            'shayari';

          existing.push({
            id: nextId,
            slug: `${baseSlug}-${nextId}`,
            textHindi: item.textHindi.trim(),
            textHinglish: item.textHinglish.trim(),
            lineCount: item.lineCount || 2,
            mood: cat.name.split('&')[0].trim(),
            isAdult: cat.isAdult,
            viewsCount: 100 + ((nextId * 37) % 1900),
            sharesCount: 20 + ((nextId * 13) % 450),
            defaultBgUrl: null,
            categorySlug: cat.slug,
            categoryName: cat.name,
          });
          nextId++;
          needed--;
          addedInBatch++;
        }

        console.log(`  -> Added ${addedInBatch} to ${cat.slug}`);
        fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), 'utf8');
        batchNum++;
        if (addedInBatch === 0) retries++;
      } catch (err) {
        console.error(`  -> Error on ${cat.slug}:`, err);
        retries++;
      }
    }
  }

  console.log(`Done! Total shayaris in initial-shayaris.json: ${existing.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
