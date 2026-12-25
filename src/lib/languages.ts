export type LangCode = 'hi' | 'en' | 'pa' | 'ur' | 'mr' | 'gu' | 'bn';

export interface LanguageMeta {
  code: LangCode;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  seoTitle: string;
  seoDesc: string;
  fontFamily?: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'hi',
    label: 'Hindi / Hinglish',
    nativeLabel: 'हिंदी',
    dir: 'ltr',
    seoTitle: 'Hindi & Hinglish Shayari, Photo Cards & Reels',
    seoDesc: 'Best Hindi and Hinglish shayari for WhatsApp Status, Instagram Reels, and Photo Cards.',
  },
  {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    dir: 'ltr',
    seoTitle: 'English Love Quotes, Attitude Status & Wishes',
    seoDesc: 'Heart-touching English quotes, birthday wishes, attitude captions, and 10s HD reel templates.',
  },
  {
    code: 'pa',
    label: 'Punjabi',
    nativeLabel: 'ਪੰਜਾਬੀ',
    dir: 'ltr',
    seoTitle: 'Punjabi Shayari & Status (ਪੰਜਾਬੀ ਸ਼ਾਇਰੀ)',
    seoDesc: 'Best Punjabi romantic, attitude, and sad shayari in Gurmukhi & Roman Punjabi.',
    fontFamily: '"Noto Sans Gurmukhi", sans-serif',
  },
  {
    code: 'ur',
    label: 'Urdu',
    nativeLabel: 'اردو',
    dir: 'rtl',
    seoTitle: 'Urdu Shayari & Ghazals (اردو شاعری)',
    seoDesc: 'Classic and romantic Urdu shayari, poetry, and couplets in Urdu script & Roman Urdu.',
    fontFamily: '"Noto Nastaliq Urdu", serif',
  },
  {
    code: 'mr',
    label: 'Marathi',
    nativeLabel: 'मराठी',
    dir: 'ltr',
    seoTitle: 'Marathi Shayari & Status (मराठी शायरी)',
    seoDesc: 'Best Marathi love, birthday, friendship, and attitude quotes & status.',
  },
  {
    code: 'gu',
    label: 'Gujarati',
    nativeLabel: 'ગુજરાતી',
    dir: 'ltr',
    seoTitle: 'Gujarati Shayari & Quotes (ગુજરાતી શાયરી)',
    seoDesc: 'Heartwarming Gujarati shayari, love quotes, and status for WhatsApp & Reels.',
    fontFamily: '"Noto Sans Gujarati", sans-serif',
  },
  {
    code: 'bn',
    label: 'Bengali',
    nativeLabel: 'বাংলা',
    dir: 'ltr',
    seoTitle: 'Bengali Shayari & Kabita (বাংলা শায়রি)',
    seoDesc: 'Soulful Bengali love quotes, sad poetry, and status.',
    fontFamily: '"Noto Sans Bengali", sans-serif',
  },
];

export function getLanguageMeta(code?: string): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0]
  );
}

export function getShayariTextForLang(
  item: {
    textHindi: string;
    textHinglish: string;
    translations?: Record<string, { text: string; romanText?: string }>;
  },
  lang: LangCode,
  script: 'hindi' | 'hinglish'
): string {
  if (lang === 'hi') {
    return script === 'hindi' ? item.textHindi : item.textHinglish;
  }
  const t = item.translations?.[lang];
  if (t?.text) return t.text;
  return script === 'hindi' ? item.textHindi : item.textHinglish;
}
