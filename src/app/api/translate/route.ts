import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getLanguageMeta, SUPPORTED_LANGUAGES, type LangCode } from '@/lib/languages';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      shayariIds?: number[];
      lang?: string;
    };

    const lang = body.lang as LangCode | undefined;
    const isValidLang =
      lang && lang !== 'hi' && SUPPORTED_LANGUAGES.some((l) => l.code === lang);
    if (!isValidLang || !Array.isArray(body.shayariIds) || body.shayariIds.length === 0) {
      return NextResponse.json({ translations: {} });
    }

    const ids = body.shayariIds
      .filter((id) => Number.isInteger(id) && id > 0)
      .slice(0, 20);

    if (ids.length === 0 || !process.env.DATABASE_URL) {
      return NextResponse.json({ translations: {} });
    }

    // 1. Check existing cached translations in DB
    const existing = await prisma.shayariTranslation.findMany({
      where: { shayariId: { in: ids }, lang },
    });

    const result: Record<number, { text: string; romanText?: string }> = {};
    const existingSet = new Set<number>();
    for (const row of existing) {
      existingSet.add(row.shayariId);
      result[row.shayariId] = {
        text: row.text,
        romanText: row.romanText || undefined,
      };
    }

    const missingIds = ids.filter((id) => !existingSet.has(id));
    if (missingIds.length === 0 || !process.env.OPENROUTER_API_KEY) {
      return NextResponse.json({ translations: result });
    }

    // 2. Fetch missing shayaris from DB
    const missingRows = await prisma.shayari.findMany({
      where: { id: { in: missingIds } },
      select: { id: true, textHinglish: true },
    });
    if (missingRows.length === 0) {
      return NextResponse.json({ translations: result });
    }

    const meta = getLanguageMeta(lang);
    const model = process.env.OPENROUTER_MODEL || 'google/gemini-3.8-flash';
    const prompt = `Translate/adapt these ${missingRows.length} Hindi/Hinglish shayaris into ${meta.label} (${meta.nativeLabel}).
Preserve the poetic emotion, line breaks, and 2-4 line structure.
Input: ${JSON.stringify(missingRows.map((r) => ({ id: r.id, text: r.textHinglish })))}
Return ONLY valid JSON: {"items": [{"id": 123, "text": "..."}]}`;

    const aiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'You are a master multilingual poet. Output strictly valid JSON only.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      }),
    });

    if (!aiRes.ok) {
      return NextResponse.json({ translations: result });
    }

    const aiData = (await aiRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = aiData.choices?.[0]?.message?.content?.trim() || '{"items":[]}';
    const parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, '')) as {
      items?: Array<{ id: number; text: string }>;
    };

    const toSave: Array<{ shayariId: number; lang: string; text: string }> = [];
    for (const item of parsed.items || []) {
      if (item.id && item.text && missingIds.includes(item.id)) {
        result[item.id] = { text: item.text };
        toSave.push({ shayariId: item.id, lang, text: item.text });
      }
    }

    if (toSave.length > 0) {
      await prisma.shayariTranslation.createMany({
        data: toSave,
        skipDuplicates: true,
      });
    }

    return NextResponse.json({ translations: result });
  } catch {
    return NextResponse.json({ translations: {} });
  }
}
