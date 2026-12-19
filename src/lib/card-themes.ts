import type { ShayariItem } from './fallback-data';

export interface CardTheme {
  id: string;
  label: string;
  colors: [string, string, string];
  glow: string;
}

export interface ArtBackground {
  id: string;
  label: string;
  url: string;
  suggestedDarkness?: number;
}

export const ART_BACKGROUNDS: ArtBackground[] = [
  { id: 'love-couple', label: 'Love Neon', url: '/bg/love-couple.jpg', suggestedDarkness: 0.15 },
  { id: 'sad-heart', label: 'Sad Rain', url: '/bg/sad-heart.jpg', suggestedDarkness: 0.15 },
  { id: 'royal-attitude', label: 'Royal Gold', url: '/bg/royal-attitude.jpg', suggestedDarkness: 0.15 },
  { id: 'mahadev-bhakti', label: 'Mahadev', url: '/bg/mahadev-bhakti.jpg', suggestedDarkness: 0.15 },
  { id: 'spicy-velvet', label: 'Spicy Rose', url: '/bg/spicy-velvet.jpg', suggestedDarkness: 0.15 },
  { id: 'couple-1', label: 'Red Embrace', url: '/bg/couple-1.jpg', suggestedDarkness: 0.2 },
  { id: 'couple-2', label: 'Heart Glow', url: '/bg/couple-2.jpg', suggestedDarkness: 0.2 },
  { id: 'couple-3', label: 'Dark Close', url: '/bg/couple-3.jpg', suggestedDarkness: 0.25 },
  { id: 'couple-4', label: 'Sky Love', url: '/bg/couple-4.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-5', label: 'Forever Hug', url: '/bg/couple-5.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-6', label: 'Cheek Kiss', url: '/bg/couple-6.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-7', label: 'Warm Shadow', url: '/bg/couple-7.jpg', suggestedDarkness: 0.35 },
  { id: 'couple-8', label: 'Sunlit Joy', url: '/bg/couple-8.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-9', label: 'Red Rose', url: '/bg/couple-9.jpg', suggestedDarkness: 0.35 },
  { id: 'couple-10', label: 'Harbor Walk', url: '/bg/couple-10.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-11', label: 'Lakeside', url: '/bg/couple-11.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-12', label: 'Peak Laugh', url: '/bg/couple-12.jpg', suggestedDarkness: 0.35 },
  { id: 'couple-13', label: 'Breeze Smile', url: '/bg/couple-13.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-14', label: 'Meadow Love', url: '/bg/couple-14.jpg', suggestedDarkness: 0.4 },
  { id: 'couple-15', label: 'Grass Smile', url: '/bg/couple-15.jpg', suggestedDarkness: 0.4 },
];

export const PRESET_THEMES: CardTheme[] = [
  {
    id: 'sunset-love',
    label: 'Sunset Glow',
    colors: ['#1b0a2e', '#7c1d4c', '#c2410c'],
    glow: 'rgba(251, 146, 60, 0.35)',
  },
  {
    id: 'midnight-rose',
    label: 'Midnight Rose',
    colors: ['#0f0720', '#4c0d35', '#090915'],
    glow: 'rgba(244, 63, 94, 0.35)',
  },
  {
    id: 'rainy-blues',
    label: 'Rainy Blues',
    colors: ['#061326', '#0f2942', '#050914'],
    glow: 'rgba(56, 189, 248, 0.28)',
  },
  {
    id: 'royal-gold',
    label: 'Royal Gold',
    colors: ['#0c0a14', '#2e210b', '#09090d'],
    glow: 'rgba(251, 191, 36, 0.34)',
  },
  {
    id: 'emerald-forest',
    label: 'Emerald Mist',
    colors: ['#051c17', '#0d3b30', '#040d0b'],
    glow: 'rgba(52, 211, 153, 0.3)',
  },
  {
    id: 'aurora-night',
    label: 'Aurora Night',
    colors: ['#06152b', '#1e1b4b', '#0b091a'],
    glow: 'rgba(129, 140, 248, 0.34)',
  },
  {
    id: 'tricolor-pride',
    label: 'Tricolor Pride',
    colors: ['#4a1d06', '#0b1538', '#062b19'],
    glow: 'rgba(249, 115, 22, 0.3)',
  },
  {
    id: 'festive-sparkle',
    label: 'Festive Sparkle',
    colors: ['#2b082e', '#6d124e', '#422006'],
    glow: 'rgba(244, 114, 182, 0.35)',
  },
  {
    id: 'crimson-velvet',
    label: 'Crimson Velvet',
    colors: ['#1f040b', '#5e0a23', '#0a0306'],
    glow: 'rgba(225, 29, 72, 0.38)',
  },
  {
    id: 'ocean-dusk',
    label: 'Ocean Dusk',
    colors: ['#081c2e', '#134e4a', '#0a0f1f'],
    glow: 'rgba(45, 212, 191, 0.3)',
  },
];

export function getDefaultThemeIndex(shayari: ShayariItem | null): number {
  if (!shayari) return 0;
  if (shayari.isAdult) return 8;
  const key = `${shayari.categorySlug || ''} ${shayari.mood}`.toLowerCase();
  if (/sad|bewafa|breakup|tanhai|alone|emotional|miss|yaad/.test(key)) return 2;
  if (/attitude|royal|ghalib|urdu|classic/.test(key)) return 3;
  if (/dosti|friend|maa|baap|family|motivat|success/.test(key)) return 4;
  if (/poem|kavita|nazm|morning|night/.test(key)) return 5;
  if (/desh|bhakti|patriotic/.test(key)) return 6;
  if (/festival|birthday|anniversary|funny|comedy/.test(key)) return 7;
  if (/heart/.test(key)) return 1;
  return 0;
}

export function getDefaultArtUrl(shayari: ShayariItem | null): string | null {
  if (!shayari) return null;
  if (shayari.isAdult) return '/bg/spicy-velvet.jpg';
  const key = `${shayari.categorySlug || ''} ${shayari.mood}`.toLowerCase();
  if (/love|romantic|couple|pati|patni|boyfriend|girlfriend|heart|birthday|anniversary/.test(key)) {
    return '/bg/love-couple.jpg';
  }
  if (/sad|bewafa|breakup|tanhai|alone|emotional|miss|yaad/.test(key)) {
    return '/bg/sad-heart.jpg';
  }
  if (/attitude|royal|ghalib|urdu|classic|motivat|success/.test(key)) {
    return '/bg/royal-attitude.jpg';
  }
  if (/mahadev|bhakti/.test(key)) {
    return '/bg/mahadev-bhakti.jpg';
  }
  return null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateShayariCardPngFile(
  shayari: ShayariItem,
  text: string,
  watermarkDomain: string
): Promise<File | null> {
  if (typeof document === 'undefined') return null;

  await document.fonts.ready;

  const width = 1080;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const artUrl = getDefaultArtUrl(shayari);
  const artImg = artUrl ? await loadImage(artUrl) : null;

  if (artImg) {
    const imgRatio = artImg.width / artImg.height;
    const canvasRatio = width / height;
    let drawW = width;
    let drawH = height;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > canvasRatio) {
      drawW = height * imgRatio;
      offsetX = (width - drawW) / 2;
    } else {
      drawH = width / imgRatio;
      offsetY = (height - drawH) / 2;
    }
    ctx.drawImage(artImg, offsetX, offsetY, drawW, drawH);
  } else {
    const theme = PRESET_THEMES[getDefaultThemeIndex(shayari)];
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, theme.colors[0]);
    grad.addColorStop(0.52, theme.colors[1]);
    grad.addColorStop(1, theme.colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      40,
      width * 0.5,
      height * 0.45,
      width * 0.65
    );
    glow.addColorStop(0, theme.glow);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 20;

  const maxWidth = width - 160;
  const maxTextHeight = height - 300;
  let fontSize = 54;

  const computeLines = (size: number) => {
    ctx.font = `600 ${size}px "Geist", "Noto Sans Devanagari", sans-serif`;
    const lines: string[] = [];
    for (const rawLine of text.split('\n')) {
      const words = rawLine.split(' ');
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
    }
    return lines;
  };

  let wrappedLines = computeLines(fontSize);
  while (
    wrappedLines.length * (fontSize * 1.48) > maxTextHeight &&
    fontSize > 26
  ) {
    fontSize -= 2;
    wrappedLines = computeLines(fontSize);
  }

  const lineHeight = fontSize * 1.48;
  const totalHeight = wrappedLines.length * lineHeight;
  const startY = height / 2 - totalHeight / 2 + lineHeight / 2;

  wrappedLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  ctx.shadowBlur = 0;
  ctx.font = '500 28px "Geist", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillText(watermarkDomain, width / 2, height - 86);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(null);
        return;
      }
      resolve(new File([blob], `${shayari.slug}.png`, { type: 'image/png' }));
    }, 'image/png');
  });
}
