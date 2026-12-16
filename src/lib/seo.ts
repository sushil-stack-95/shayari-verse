export const CLEAN_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://shayari.vibears.in';
export const SPICY_SITE_URL =
  process.env.NEXT_PUBLIC_SPICY_URL || 'https://spicyshayari.vibears.in';

export const CLEAN_HOSTNAME = new URL(CLEAN_SITE_URL).hostname.toLowerCase();
export const SPICY_HOSTNAME = new URL(SPICY_SITE_URL).hostname.toLowerCase();

export const SITE_NAME = 'Vibears Shayari';
export const SITE_TAGLINE =
  'Hindi & Hinglish Shayari, Photo Card & 9:16 Reel Studio';

export function isSpicyHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const host = hostHeader.split(':')[0].toLowerCase();
  return (
    host === SPICY_HOSTNAME ||
    host.startsWith('spice.') ||
    host.startsWith('spicy.')
  );
}

export function getBaseUrlForHost(hostHeader: string | null): string {
  if (isSpicyHost(hostHeader)) return SPICY_SITE_URL;
  return CLEAN_SITE_URL;
}
