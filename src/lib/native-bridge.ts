export interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    Filesystem?: {
      writeFile: (opts: {
        path: string;
        data: string;
        directory: string;
        recursive?: boolean;
      }) => Promise<{ uri: string }>;
    };
    Share?: {
      share: (opts: {
        title?: string;
        text?: string;
        url?: string;
        files?: string[];
        dialogTitle?: string;
      }) => Promise<unknown>;
    };
  };
}

export function isCapacitorApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const base64 = result.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Saves a Blob (PNG or Video) on native Android via Capacitor Filesystem + Share,
 * or falls back to standard browser download.
 */
export async function saveMediaFile(
  blob: Blob,
  filename: string
): Promise<boolean> {
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;

  if (cap?.isNativePlatform?.() && cap.Plugins?.Filesystem) {
    try {
      const base64 = await blobToBase64(blob);
      const saved = await cap.Plugins.Filesystem.writeFile({
        path: `Vibears/${filename}`,
        data: base64,
        directory: 'DOCUMENTS',
        recursive: true,
      });

      if (cap.Plugins.Share) {
        await cap.Plugins.Share.share({
          title: 'Vibears Shayari',
          files: [saved.uri],
          dialogTitle: 'Save or Share Shayari',
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  return true;
}

/**
 * Shares an image or video File + text/link natively via Capacitor (Android) or Web Share API.
 */
export async function shareMediaFile(
  file: File,
  text: string,
  shareUrl: string
): Promise<boolean> {
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;

  if (
    cap?.isNativePlatform?.() &&
    cap.Plugins?.Filesystem &&
    cap.Plugins?.Share
  ) {
    try {
      const base64 = await blobToBase64(file);
      const saved = await cap.Plugins.Filesystem.writeFile({
        path: file.name,
        data: base64,
        directory: 'CACHE',
      });
      await cap.Plugins.Share.share({
        title: 'Vibears Shayari',
        text: `${text}\n\n${shareUrl}`,
        files: [saved.uri],
        dialogTitle: 'Share Shayari Card / Reel',
      });
      return true;
    } catch {
      return false;
    }
  }

  if (
    typeof navigator !== 'undefined' &&
    navigator.share &&
    navigator.canShare?.({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: 'Vibears Shayari',
        text: `${text}\n\n${shareUrl}`,
      });
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export const shareImageWithText = shareMediaFile;
