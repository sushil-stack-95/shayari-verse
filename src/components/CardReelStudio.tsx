'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  ImagePlus,
  Languages,
  Music,
  PenLine,
  Share2,
  User,
  X,
} from 'lucide-react';
import type { ShayariItem } from '@/lib/fallback-data';
import {
  ART_BACKGROUNDS,
  getDefaultArtUrl,
  getDefaultThemeIndex,
  PRESET_THEMES,
} from '@/lib/card-themes';
import { exportWhatsAppMp4 } from '@/lib/mp4-exporter';
import { saveMediaFile, shareMediaFile } from '@/lib/native-bridge';
import { AdsterraBanner } from './AdsterraBanner';
import { useScript, type ScriptMode } from './ScriptContext';

interface CardReelStudioProps {
  shayari: ShayariItem | null;
  shayarisList?: ShayariItem[];
  onSelectShayari?: (next: ShayariItem) => void;
  onClose: () => void;
  watermarkDomain?: string;
}

type AudioPreset = 'none' | 'lofi' | 'piano';

const TEXT_COLORS = [
  { id: 'white', label: 'White', hex: '#ffffff' },
  { id: 'gold', label: 'Gold', hex: '#fde047' },
  { id: 'rose', label: 'Rose', hex: '#fda4af' },
  { id: 'cyan', label: 'Sky', hex: '#7dd3fc' },
  { id: 'mint', label: 'Mint', hex: '#6ee7b7' },
];

const FONT_STYLES = [
  {
    id: 'modern',
    label: 'Modern',
    stack: '"Geist", "Noto Sans Devanagari", sans-serif',
  },
  {
    id: 'handwritten',
    label: 'Handwritten',
    stack: '"Kalam", "Noto Sans Devanagari", cursive',
  },
  {
    id: 'classic',
    label: 'Classic',
    stack: '"Tiro Devanagari Hindi", Georgia, serif',
  },
  {
    id: 'bold',
    label: 'Poppins',
    stack: '"Poppins", "Noto Sans Devanagari", sans-serif',
  },
];

function trackExport(id: number) {
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, action: 'export' }),
  }).catch(() => {});
}

function createAmbientAudioTrack(preset: AudioPreset) {
  if (preset === 'none' || typeof AudioContext === 'undefined') {
    return null;
  }
  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.8);
  masterGain.connect(dest);

  const freqs =
    preset === 'lofi' ? [220, 261.63, 329.63, 392] : [261.63, 329.63, 392, 493.88];

  const oscillators = freqs.map((freq, idx) => {
    const osc = audioCtx.createOscillator();
    osc.type = preset === 'lofi' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(0.22 / (idx + 1), audioCtx.currentTime);
    osc.connect(oscGain);
    oscGain.connect(masterGain);
    osc.start();
    return osc;
  });

  return {
    stream: dest.stream,
    stop: () => {
      oscillators.forEach((o) => {
        try {
          o.stop();
        } catch {
          // Ignore
        }
      });
      void audioCtx.close();
    },
  };
}

export function CardReelStudio({
  shayari,
  shayarisList = [],
  onSelectShayari,
  onClose,
  watermarkDomain = 'shayari.vibears.in',
}: CardReelStudioProps) {
  const { script } = useScript();
  const [studioScript, setStudioScript] = useState<ScriptMode>(script);
  const [aspect, setAspect] = useState<'9:16' | '1:1'>('9:16');
  const [themeIndex, setThemeIndex] = useState(0);
  const [darkness, setDarkness] = useState(0.15);
  const [fontSize, setFontSize] = useState(60);
  const [textColor, setTextColor] = useState('#ffffff');
  const [fontStyleId, setFontStyleId] = useState('modern');
  const [textOffsetX, setTextOffsetX] = useState(0);
  const [textOffsetY, setTextOffsetY] = useState(0);
  const [customText, setCustomText] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [authorTag, setAuthorTag] = useState('');
  const [audioPreset, setAudioPreset] = useState<AudioPreset>('lofi');
  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [selectedArtUrl, setSelectedArtUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [shareHint, setShareHint] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!shayari) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, shayari]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    startOffX: number;
    startOffY: number;
  }>({ active: false, startClientX: 0, startClientY: 0, startOffX: 0, startOffY: 0 });
  const lastTapRef = useRef<number>(0);
  const wasOpenRef = useRef(false);

  const loadArtBackground = useCallback(
    (url: string | null, suggestedDarkness?: number) => {
      setSelectedArtUrl(url);
      if (typeof suggestedDarkness === 'number') {
        setDarkness(suggestedDarkness);
      }
      if (!url) {
        setUploadedImg(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => setUploadedImg(img);
      img.onerror = () => setUploadedImg(null);
      img.src = url;
    },
    []
  );

  useEffect(() => {
    if (!shayari) {
      wasOpenRef.current = false;
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      setStudioScript(script);
      setIsCustomMode(shayari.id === -1);
      setCustomText(
        shayari.id === -1
          ? ''
          : script === 'hindi'
            ? shayari.textHindi
            : shayari.textHinglish
      );
      setThemeIndex(getDefaultThemeIndex(shayari));
      loadArtBackground(getDefaultArtUrl(shayari));
    }
  }, [loadArtBackground, script, shayari]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const drawFrame = useCallback(
    async (alpha = 1, pulse = 0) => {
      const canvas = canvasRef.current;
      if (!canvas || !shayari) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      await document.fonts.ready;

      const width = 1080;
      const height = aspect === '9:16' ? 1920 : 1080;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      if (uploadedImg) {
        const imgRatio = uploadedImg.width / uploadedImg.height;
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
        ctx.drawImage(uploadedImg, offsetX, offsetY, drawW, drawH);
      } else {
        const theme = PRESET_THEMES[themeIndex];
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, theme.colors[0]);
        grad.addColorStop(0.52, theme.colors[1]);
        grad.addColorStop(1, theme.colors[2]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        const glow = ctx.createRadialGradient(
          width * 0.5,
          height * (0.36 + Math.sin(pulse) * 0.03),
          40,
          width * 0.5,
          height * 0.45,
          width * 0.68
        );
        glow.addColorStop(0, theme.glow);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        // Subtle bokeh particles for depth
        const bokehPoints = [
          [0.18, 0.22, 110],
          [0.82, 0.28, 140],
          [0.24, 0.76, 130],
          [0.8, 0.72, 95],
        ];
        bokehPoints.forEach(([bx, by, br], idx) => {
          const bGrad = ctx.createRadialGradient(
            width * bx,
            height * (by + Math.cos(pulse + idx) * 0.015),
            0,
            width * bx,
            height * by,
            br
          );
          bGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
          bGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = bGrad;
          ctx.fillRect(0, 0, width, height);
        });
      }

      ctx.fillStyle = `rgba(0, 0, 0, ${darkness})`;
      ctx.fillRect(0, 0, width, height);

      // Subtle inner card frame
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 3;
      ctx.strokeRect(44, 44, width - 88, height - 88);

      const text = isCustomMode
        ? customText.trim() || 'अपनी शायरी यहाँ लिखें...'
        : studioScript === 'hindi'
          ? shayari.textHindi
          : shayari.textHinglish;
      const activeFontStack =
        FONT_STYLES.find((f) => f.id === fontStyleId)?.stack ||
        FONT_STYLES[0].stack;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 18;

      const maxWidth = width - 160;
      const maxTextHeight = height - 360;
      let activeFontSize = fontSize;
      let wrappedLines: string[] = [];

      const computeLines = (size: number) => {
        ctx.font = `600 ${size}px ${activeFontStack}`;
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

      wrappedLines = computeLines(activeFontSize);
      while (
        wrappedLines.length * (activeFontSize * 1.48) > maxTextHeight &&
        activeFontSize > 26
      ) {
        activeFontSize -= 2;
        wrappedLines = computeLines(activeFontSize);
      }

      const lineHeight = activeFontSize * 1.48;
      const totalHeight = wrappedLines.length * lineHeight;
      const centerX = width / 2 + textOffsetX * width;
      const centerY = height / 2 + textOffsetY * height;
      const startY = centerY - totalHeight / 2 + lineHeight / 2;

      wrappedLines.forEach((line, idx) => {
        ctx.fillText(line, centerX, startY + idx * lineHeight);
      });

      ctx.shadowBlur = 0;
      if (authorTag.trim()) {
        ctx.font = '700 44px "Geist", sans-serif';
        ctx.fillStyle = 'rgba(253, 224, 71, 0.95)';
        ctx.fillText(authorTag.trim(), width / 2, height - 155);
      }

      ctx.font = '500 28px "Geist", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.fillText(watermarkDomain, width / 2, height - 92);
      ctx.restore();
    },
    [
      aspect,
      authorTag,
      customText,
      darkness,
      fontSize,
      fontStyleId,
      isCustomMode,
      shayari,
      studioScript,
      textColor,
      textOffsetX,
      textOffsetY,
      themeIndex,
      uploadedImg,
      watermarkDomain,
    ]
  );

  useEffect(() => {
    void drawFrame(1, 0);
  }, [drawFrame]);

  if (!shayari || !mounted) return null;

  const currentIdx = shayarisList.findIndex((s) => s.id === shayari.id);
  const canNavigate = Boolean(onSelectShayari && shayarisList.length > 1 && currentIdx !== -1);
  const goPrev = () => {
    if (!canNavigate || !onSelectShayari) return;
    const prevIdx = (currentIdx - 1 + shayarisList.length) % shayarisList.length;
    onSelectShayari(shayarisList[prevIdx]);
  };
  const goNext = () => {
    if (!canNavigate || !onSelectShayari) return;
    const nextIdx = (currentIdx + 1) % shayarisList.length;
    onSelectShayari(shayarisList[nextIdx]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    const img = new Image();
    img.onload = () => {
      setSelectedArtUrl('custom');
      setUploadedImg(img);
    };
    img.src = url;
  };

  const handleDownloadPng = async () => {
    await drawFrame(1, 0);
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      void saveMediaFile(blob, `${shayari.slug}-${aspect.replace(':', 'x')}.png`);
      trackExport(shayari.id);
    }, 'image/png');
  };

  const handleSharePng = async () => {
    await drawFrame(1, 0);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const activeText = isCustomMode
      ? customText.trim() || shayari.textHinglish
      : studioScript === 'hindi'
        ? shayari.textHindi
        : shayari.textHinglish;
    const shareUrl = `https://${watermarkDomain}/shayari/${shayari.slug}`;

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File(
        [blob],
        `${shayari.slug}-${aspect.replace(':', 'x')}.png`,
        { type: 'image/png' }
      );
      const shared = await shareMediaFile(file, activeText, shareUrl);
      if (!shared) {
        await saveMediaFile(blob, file.name);
        await navigator.clipboard
          ?.writeText(`${activeText}\n\n${shareUrl}`)
          .catch(() => {});
        setShareHint('PNG downloaded & link copied! Ready to post on social media.');
        setTimeout(() => setShareHint(''), 3000);
      }
      trackExport(shayari.id);
    }, 'image/png');
  };

  const recordReel = async (shareAfter: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsRecording(true);
    setRecordProgress(0);

    const finishWithBlob = async (blob: Blob, ext: string, mimeType: string) => {
      const filename = `${shayari.slug}-reel.${ext}`;
      if (shareAfter) {
        const activeText = isCustomMode
          ? customText.trim() || shayari.textHinglish
          : studioScript === 'hindi'
            ? shayari.textHindi
            : shayari.textHinglish;
        const shareUrl = `https://${watermarkDomain}/shayari/${shayari.slug}`;
        const file = new File([blob], filename, { type: mimeType });
        const shared = await shareMediaFile(file, activeText, shareUrl);
        if (!shared) {
          await saveMediaFile(blob, filename);
          await navigator.clipboard
            ?.writeText(`${activeText}\n\n${shareUrl}`)
            .catch(() => {});
          setShareHint('Video downloaded & link copied! Ready to share.');
          setTimeout(() => setShareHint(''), 3000);
        }
      } else {
        await saveMediaFile(blob, filename);
      }

      setIsRecording(false);
      setRecordProgress(0);
      trackExport(shayari.id);
    };

    // 1. Primary: Encode true H.264 + AAC .mp4 via WebCodecs (WhatsApp-compatible)
    try {
      const mp4Result = await exportWhatsAppMp4({
        sourceCanvas: canvas,
        aspect,
        durationSeconds: 10,
        fps: 30,
        audioPreset,
        drawFrame,
        onProgress: setRecordProgress,
      });
      if (mp4Result) {
        await finishWithBlob(mp4Result.blob, 'mp4', 'video/mp4');
        return;
      }
    } catch (err) {
      console.warn('WebCodecs MP4 export failed, falling back to MediaRecorder:', err);
    }

    // 2. Fallback: MediaRecorder
    if (typeof MediaRecorder === 'undefined') {
      setIsRecording(false);
      return;
    }

    const mimeTypes = [
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm',
    ];
    const mimeType =
      mimeTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
    if (!mimeType) {
      setIsRecording(false);
      return;
    }

    const videoStream = canvas.captureStream(30);
    const ambient = createAmbientAudioTrack(audioPreset);
    const combinedTracks = [
      ...videoStream.getVideoTracks(),
      ...(ambient ? ambient.stream.getAudioTracks() : []),
    ];
    const combinedStream = new MediaStream(combinedTracks);

    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = async () => {
      ambient?.stop();
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType });
      await finishWithBlob(blob, ext, mimeType);
    };

    recorder.start();
    const durationMs = 10000;
    const start = performance.now();

    const step = async (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      setRecordProgress(Math.round(progress * 100));

      const fadeAlpha = Math.min(elapsed / 900, 1);
      await drawFrame(fadeAlpha, progress * Math.PI * 2);

      if (elapsed < durationMs) {
        requestAnimationFrame(step);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(step);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-3xl border border-white/15 bg-[#0d0d14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between border-b border-white/10 bg-[#0d0d14]">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-base font-bold text-white">
              Photo Card &amp; Reel Studio
            </h2>
            <p className="hidden sm:block text-xs text-zinc-400">
              HD PNG &amp; 10s MP4 Reel Export
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Studio"
            className="rounded-xl bg-white/10 p-1.5 text-zinc-200 hover:bg-rose-500/20 hover:text-white cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div className="flex flex-col items-center gap-2.5 bg-black/40 rounded-2xl p-4 border border-white/5">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                const now = Date.now();
                if (now - lastTapRef.current < 300) {
                  setTextOffsetX(0);
                  setTextOffsetY(0);
                  lastTapRef.current = 0;
                  return;
                }
                lastTapRef.current = now;
                e.currentTarget.setPointerCapture(e.pointerId);
                dragRef.current = {
                  active: true,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startOffX: textOffsetX,
                  startOffY: textOffsetY,
                };
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const rect = e.currentTarget.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                const dx = (e.clientX - dragRef.current.startClientX) / rect.width;
                const dy = (e.clientY - dragRef.current.startClientY) / rect.height;
                setTextOffsetX(
                  Math.max(-0.35, Math.min(0.35, dragRef.current.startOffX + dx))
                );
                setTextOffsetY(
                  Math.max(-0.38, Math.min(0.38, dragRef.current.startOffY + dy))
                );
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerCancel={() => {
                dragRef.current.active = false;
              }}
              className={`rounded-xl shadow-2xl max-h-[440px] w-auto object-contain touch-none select-none cursor-grab active:cursor-grabbing ${
                aspect === '9:16' ? 'aspect-[9/16]' : 'aspect-square'
              }`}
            />

            <div className="flex flex-wrap items-center justify-center gap-1.5 w-full">
              {canNavigate && (
                <div className="flex items-center gap-1.5 w-full justify-center pb-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={isRecording}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer disabled:opacity-50"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev Shayari
                  </button>
                  <span className="text-[11px] text-zinc-400 px-1.5">
                    {currentIdx + 1} / {shayarisList.length}
                  </span>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={isRecording}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25 cursor-pointer disabled:opacity-50"
                  >
                    Next Shayari
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {(
                [
                  { label: 'Top', y: -0.26 },
                  { label: 'Center', y: 0 },
                  { label: 'Bottom', y: 0.24 },
                ] as const
              ).map((pos) => (
                <button
                  key={pos.label}
                  type="button"
                  onClick={() => {
                    setTextOffsetX(0);
                    setTextOffsetY(pos.y);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border cursor-pointer transition ${
                    Math.abs(textOffsetY - pos.y) < 0.04 &&
                    Math.abs(textOffsetX) < 0.04
                      ? 'border-rose-500 bg-rose-500/20 text-white'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
              <span className="text-[10px] text-zinc-400 ml-1">
                Drag to move • Double-tap to reset
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAspect('9:16')}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition ${
                  aspect === '9:16'
                    ? 'bg-rose-500 text-white'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                9:16 Status / Reel
              </button>
              <button
                type="button"
                onClick={() => setAspect('1:1')}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition ${
                  aspect === '1:1'
                    ? 'bg-rose-500 text-white'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                1:1 Instagram Post
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = studioScript === 'hindi' ? 'hinglish' : 'hindi';
                  setStudioScript(next);
                  if (!isCustomMode) {
                    setCustomText(
                      next === 'hindi' ? shayari.textHindi : shayari.textHinglish
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-rose-400" />
                {studioScript === 'hindi' ? 'हिंदी' : 'Hinglish'}
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <PenLine className="w-3.5 h-3.5 text-rose-400" />
                  Write / Edit Custom Shayari
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomMode(true);
                      setCustomText('');
                    }}
                    className="text-[11px] font-medium text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                  {isCustomMode && shayari.id !== -1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomMode(false);
                        setCustomText(
                          studioScript === 'hindi'
                            ? shayari.textHindi
                            : shayari.textHinglish
                        );
                      }}
                      className="text-[11px] font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              <textarea
                rows={3}
                maxLength={450}
                value={
                  isCustomMode
                    ? customText
                    : studioScript === 'hindi'
                      ? shayari.textHindi
                      : shayari.textHinglish
                }
                onChange={(e) => {
                  setIsCustomMode(true);
                  setCustomText(e.target.value);
                }}
                placeholder="Apni khud ki shayari, quote ya wish yahan likhein (Enter for new line)..."
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-rose-500/60 focus:outline-none resize-y leading-relaxed"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mb-1.5">
                <User className="w-3.5 h-3.5 text-rose-400" />
                Your Name / @handle (Optional)
              </label>
              <input
                type="text"
                maxLength={32}
                value={authorTag}
                onChange={(e) => setAuthorTag(e.target.value)}
                placeholder="e.g. @rahul_writes"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-rose-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mb-1.5">
                <Music className="w-3.5 h-3.5 text-rose-400" />
                Reel Background Audio
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'lofi', label: 'Lofi Warm Pad' },
                    { id: 'piano', label: 'Soft Piano Drone' },
                    { id: 'none', label: 'Silent' },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAudioPreset(a.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs border cursor-pointer transition ${
                      audioPreset === a.id
                        ? 'border-rose-500 bg-rose-500/20 text-white'
                        : 'border-white/10 bg-white/5 text-zinc-300'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">
                Background Photos ({ART_BACKGROUNDS.length}), Gradients or Upload Photo
              </label>
              <div className="flex gap-2 overflow-x-auto pb-2 mb-2">
                {ART_BACKGROUNDS.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() =>
                      loadArtBackground(art.url, art.suggestedDarkness)
                    }
                    title={art.label}
                    className={`group relative shrink-0 w-14 h-20 rounded-xl overflow-hidden border-2 cursor-pointer transition ${
                      selectedArtUrl === art.url
                        ? 'border-amber-400 ring-2 ring-amber-400/40 scale-[1.03]'
                        : 'border-white/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={art.url}
                      alt={art.label}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-black/70 px-1 py-0.5 text-[9px] font-medium text-white truncate">
                      {art.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {PRESET_THEMES.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedArtUrl(null);
                      setUploadedImg(null);
                      setThemeIndex(i);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs border cursor-pointer transition ${
                      !uploadedImg && !selectedArtUrl && themeIndex === i
                        ? 'border-rose-500 bg-rose-500/20 text-white'
                        : 'border-white/10 bg-white/5 text-zinc-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-rose-400/50 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 cursor-pointer hover:bg-rose-500/20">
                  <ImagePlus className="w-3.5 h-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Text Color
                </label>
                <div className="flex items-center gap-2">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setTextColor(c.hex)}
                      title={c.label}
                      className={`h-6 w-6 rounded-full border-2 cursor-pointer transition ${
                        textColor === c.hex
                          ? 'border-rose-500 scale-110'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    title="Custom Text Color"
                    className="h-6 w-7 cursor-pointer rounded bg-transparent border-0 p-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Font Style
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {FONT_STYLES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontStyleId(f.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs border cursor-pointer transition ${
                        fontStyleId === f.id
                          ? 'border-rose-500 bg-rose-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>Darkness</span>
                  <span>{Math.round(darkness * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="0.85"
                  step="0.05"
                  value={darkness}
                  onChange={(e) => setDarkness(parseFloat(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>Font Size</span>
                  <span>{fontSize}px</span>
                </label>
                <input
                  type="range"
                  min="36"
                  max="84"
                  step="2"
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-rose-500"
                />
              </div>
            </div>

            {watermarkDomain.includes('spicy') && (
              <AdsterraBanner variant="banner-320x50" className="pt-1" />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isRecording}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-zinc-950 px-4 py-3 text-sm font-bold hover:bg-zinc-200 transition cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                Download HD PNG
              </button>

              <button
                type="button"
                onClick={() => void recordReel(false)}
                disabled={isRecording}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white px-4 py-3 text-sm font-bold shadow-lg shadow-rose-500/25 hover:opacity-95 transition cursor-pointer disabled:opacity-60"
              >
                <Film className="w-4 h-4" />
                {isRecording
                  ? `Rendering ${recordProgress}%`
                  : 'Export 10s Reel'}
              </button>

              <button
                type="button"
                onClick={handleSharePng}
                disabled={isRecording}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-200 px-4 py-2.5 text-xs font-bold hover:bg-emerald-500/25 transition cursor-pointer disabled:opacity-50"
              >
                <Share2 className="w-4 h-4" />
                Share PNG
              </button>

              <button
                type="button"
                onClick={() => void recordReel(true)}
                disabled={isRecording}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-500/35 bg-sky-500/15 text-sky-200 px-4 py-2.5 text-xs font-bold hover:bg-sky-500/25 transition cursor-pointer disabled:opacity-50"
              >
                <Share2 className="w-4 h-4" />
                {isRecording ? `Preparing ${recordProgress}%` : 'Share 10s Video'}
              </button>
            </div>

            {shareHint && (
              <p className="text-center text-xs font-medium text-emerald-300">
                {shareHint}
              </p>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
