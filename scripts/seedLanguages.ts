import fs from 'fs';
import path from 'path';
import initialShayaris from '../src/data/initial-shayaris.json';

interface StarterTranslation {
  slug: string;
  lang: string;
  text: string;
  romanText?: string;
}

const TARGET_LANGS: Array<{ code: string; name: string; instruction: string }> = [
  {
    code: 'en',
    name: 'English',
    instruction:
      'Translate/adapt the poetic meaning into natural, heart-touching English quotes/couplets (2-4 lines). Return romanText as null.',
  },
  {
    code: 'pa',
    name: 'Punjabi (Gurmukhi)',
    instruction:
      'Adapt into natural, poetic Punjabi Shayari in Gurmukhi script (text) AND Roman Punjabi (romanText). Keep the rhyme and emotion authentic.',
  },
];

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
  }>;

  // Pick top 40 Clean + top 20 Spicy shayaris (across diverse moods) for starter pack
  const cleanSample = all.filter((s) => !s.isAdult).slice(0, 40);
  const spicySample = all.filter((s) => s.isAdult).slice(0, 20);
  const sample = [...cleanSample, ...spicySample];

  const outPath = path.join(process.cwd(), 'src/data/translations-starter.json');
  const results: StarterTranslation[] = [];

  for (const lang of TARGET_LANGS) {
    console.log(`[Translating] ${sample.length} shayaris to ${lang.name}...`);
    for (let i = 0; i < sample.length; i += 20) {
      const batch = sample.slice(i, i + 20);
      const translated = await translateBatch(
        batch,
        lang.code,
        lang.name,
        lang.instruction
      );
      results.push(...translated);
      console.log(`  -> ${lang.code}: ${results.filter((r) => r.lang === lang.code).length} done`);
    }
  }

  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf-8');
  console.log(`Saved ${results.length} starter translations to ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
