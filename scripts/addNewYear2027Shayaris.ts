import fs from 'fs';
import path from 'path';
import slugify from 'slugify';

interface ShayariEntry {
  id: number;
  slug: string;
  textHindi: string;
  textHinglish: string;
  lineCount: number;
  mood: string;
  isAdult: boolean;
  viewsCount: number;
  sharesCount: number;
  defaultBgUrl: string | null;
  categorySlug: string;
}

async function generateBatch(isAdult: boolean): Promise<Array<{
  textHindi: string;
  textHinglish: string;
  lineCount: number;
  shortTitle: string;
}>> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY missing in .env');

  const model = process.env.OPENROUTER_MODEL || 'google/gemini-3.8-flash';
  const tone = isAdult
    ? 'Flirty, romantic, bold & naughty 18+ couple midnight New Year wishes in Hindi & Hinglish (referencing 2026 memories and 2027 passion/closeness, no hate speech).'
    : 'Heart-touching, emotional, warm & celebratory Happy New Year wishes/shayari in Hindi & Hinglish (referencing goodbye 2026 and welcoming 2027 with loved ones/friends/family).';

  const prompt = `Generate 32 unique 4-line Hindi & Hinglish New Year shayaris.
CRITICAL REQUIREMENT: Every single shayari MUST explicitly mention the years "2026" and "2027" (like "बहुत प्यारा सफर रहा 2026 का... बस ऐसा ही साथ 2027 में भी बनाये रखना").
Tone: ${tone}
Rules:
1. Each item MUST have "textHindi" (Devanagari Hindi, 4 lines separated by \\n, containing 2026 and 2027), "textHinglish" (Roman Hinglish, 4 lines separated by \\n, containing 2026 and 2027), "lineCount": 4, and "shortTitle" (3-5 English words).
2. Make every shayari original and varied.
Return ONLY JSON: {"items": [...]}`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: 'You are a master Hindi & Hinglish poet. Output valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
    }),
  });

  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content?.trim() || '{"items":[]}';
  const parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, '')) as {
    items?: Array<{
      textHindi: string;
      textHinglish: string;
      lineCount: number;
      shortTitle: string;
    }>;
  };
  return parsed.items || [];
}

async function main() {
  const filePath = path.join(process.cwd(), 'src/data/initial-shayaris.json');
  const existing = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as ShayariEntry[];
  let nextId = existing.reduce((max, s) => Math.max(max, s.id), 0) + 1;
  const seenSlugs = new Set(existing.map((s) => s.slug));

  const configs: Array<{ isAdult: boolean; categorySlug: string; mood: string; bg: string }> = [
    {
      isAdult: false,
      categorySlug: 'new-year-wishes-shayari-hindi',
      mood: 'New Year Wishes',
      bg: '/bg/couple-7.jpg',
    },
    {
      isAdult: true,
      categorySlug: 'spicy-new-year-wishes-18-plus',
      mood: 'Spicy New Year 18+',
      bg: '/bg/spicy-velvet.jpg',
    },
  ];

  for (const cfg of configs) {
    console.log(`[Generating 2026->2027] ${cfg.categorySlug}...`);
    const items = await generateBatch(cfg.isAdult);
    let added = 0;

    for (const item of items) {
      if (added >= 30) break;
      if (!item.textHindi?.includes('2027') || !item.textHinglish?.includes('2027')) continue;

      const base = slugify(item.shortTitle || `new-year-2027-${nextId}`, {
        lower: true,
        strict: true,
      }).slice(0, 50);
      let slug = `${base}-${nextId}`;
      while (seenSlugs.has(slug)) {
        nextId += 1;
        slug = `${base}-${nextId}`;
      }
      seenSlugs.add(slug);

      existing.push({
        id: nextId,
        slug,
        textHindi: item.textHindi.trim(),
        textHinglish: item.textHinglish.trim(),
        lineCount: item.lineCount || 4,
        mood: cfg.mood,
        isAdult: cfg.isAdult,
        viewsCount: 100 + (nextId % 900),
        sharesCount: 15 + (nextId % 80),
        defaultBgUrl: cfg.bg,
        categorySlug: cfg.categorySlug,
      });
      nextId += 1;
      added += 1;
    }
    console.log(`  -> Added ${added} (2026-2027) shayaris to ${cfg.categorySlug}`);
  }

  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), 'utf-8');
  console.log(`Done! Total shayaris: ${existing.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
