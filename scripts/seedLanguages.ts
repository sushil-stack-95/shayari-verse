import fs from 'fs';
import path from 'path';
import initialShayaris from '../src/data/initial-shayaris.json';

interface StarterTranslation {
  slug: string;
  lang: string;
  text: string;
  romanText?: string;
}

async function translateBatch(
  items: Array<{ slug: string; textHinglish: string; mood: string }>,
  langCode: string,
  langName: string,
  instruction: string
): Promise<StarterTranslation[]> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY missing in .env');

  const model = process.env.OPENROUTER_MODEL || 'google/gemini-3.8-flash';
  const prompt = `Adapt these ${items.length} Hindi/Hinglish shayaris into ${langName}.
${instruction}
Input JSON: ${JSON.stringify(items.map((i) => ({ slug: i.slug, text: i.textHinglish })))}
Return ONLY valid JSON: {"items": [{"slug": "...", "text": "...", "romanText": "..."}]}`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are a master multilingual poet. Output valid JSON only.',
        },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    }),
  });

  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content?.trim() || '{"items":[]}';
  const parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, '')) as {
    items?: Array<{ slug: string; text: string; romanText?: string }>;
  };

  return (parsed.items || [])
    .filter((x) => x.slug && x.text)
    .map((x) => ({
      slug: x.slug,
      lang: langCode,
      text: x.text,
      romanText: x.romanText || undefined,
    }));
}

async function main() {
  const all = initialShayaris as Array<{
    slug: string;
    textHinglish: string;
    mood: string;
    isAdult: boolean;
    categorySlug: string;
  }>;

  const outPath = path.join(process.cwd(), 'src/data/translations-starter.json');
  const existing: StarterTranslation[] = fs.existsSync(outPath)
    ? (JSON.parse(fs.readFileSync(outPath, 'utf-8')) as StarterTranslation[])
    : [];

  const seenPa = new Set(
    existing.filter((e) => e.lang === 'pa').map((e) => e.slug)
  );

  // Pick 140 diverse Clean + 60 Spicy items (including New Year, Love, Attitude, Birthday, Non-Veg)
  const cleanPool = [
    ...all.filter((s) => s.categorySlug === 'new-year-wishes-shayari-hindi').slice(0, 30),
    ...all.filter((s) => s.categorySlug === 'love-shayari-in-hindi-for-girlfriend').slice(0, 30),
    ...all.filter((s) => s.categorySlug === 'royal-attitude-shayari-in-hindi').slice(0, 30),
    ...all.filter((s) => s.categorySlug === 'birthday-wishes-gf-bf-hindi').slice(0, 30),
    ...all.filter((s) => s.categorySlug === 'sad-bewafa-shayari-in-hindi').slice(0, 20),
  ];
  const spicyPool = [
    ...all.filter((s) => s.categorySlug === 'non-veg-funny-shayari-hindi').slice(0, 20),
    ...all.filter((s) => s.categorySlug === 'spicy-new-year-wishes-18-plus').slice(0, 20),
    ...all.filter((s) => s.categorySlug === 'gf-bf-hot-bold-shayari-18-plus').slice(0, 20),
  ];

  const missingPa = [...cleanPool, ...spicyPool].filter((s) => !seenPa.has(s.slug));
  console.log(`[Punjabi Boost] Need ${missingPa.length} more Punjabi translations...`);

  const instruction =
    'Adapt into natural, poetic Punjabi Shayari in Gurmukhi script (text) AND Roman Punjabi (romanText). Keep the rhyme and emotion authentic.';

  for (let i = 0; i < missingPa.length; i += 20) {
    const batch = missingPa.slice(i, i + 20);
    const translated = await translateBatch(batch, 'pa', 'Punjabi (Gurmukhi)', instruction);
    for (const t of translated) {
      if (!seenPa.has(t.slug)) {
        seenPa.add(t.slug);
        existing.push(t);
      }
    }
    console.log(`  -> Total pa translations: ${seenPa.size}`);
  }

  fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), 'utf-8');
  console.log(`Saved ${existing.length} total starter translations to ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
