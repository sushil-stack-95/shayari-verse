import { ArrayBufferTarget, Muxer } from 'mp4-muxer';

export async function exportWhatsAppMp4(options: {
  sourceCanvas: HTMLCanvasElement;
  aspect: '9:16' | '1:1';
  durationSeconds?: number;
  fps?: number;
  audioPreset: 'none' | 'lofi' | 'piano';
  drawFrame: (alpha: number, pulse: number) => Promise<void>;
  onProgress: (pct: number) => void;
}): Promise<{ blob: Blob; ext: 'mp4' } | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined'
  ) {
    return null;
  }

  const {
    sourceCanvas,
    aspect,
    durationSeconds = 10,
    fps = 30,
    audioPreset,
    drawFrame,
    onProgress,
  } = options;

  // 720x1280 (9:16) or 720x720 (1:1) with H.264 Baseline Level 3.1 (avc1.42001f)
  // ensures universal WhatsApp, WhatsApp Status, Instagram & Android hardware playback
  const width = 720;
  const height = aspect === '9:16' ? 1280 : 720;

  const support = await VideoEncoder.isConfigSupported({
    codec: 'avc1.42001f',
    width,
    height,
    bitrate: 2_500_000,
    framerate: fps,
  });
  if (!support.supported) {
    return null;
  }

  let useAudio = false;
  if (audioPreset !== 'none' && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
    const audioSupport = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate: 44100,
      numberOfChannels: 1,
      bitrate: 96_000,
    }).catch(() => ({ supported: false }));
    useAudio = Boolean(audioSupport.supported);
  }

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width,
      height,
    },
    ...(useAudio
      ? {
          audio: {
            codec: 'aac',
            sampleRate: 44100,
            numberOfChannels: 1,
          },
        }
      : {}),
    fastStart: 'in-memory',
  });

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => console.error('VideoEncoder error:', err),
  });

  videoEncoder.configure({
    codec: 'avc1.42001f',
    width,
    height,
    bitrate: 2_500_000,
    framerate: fps,
    avc: { format: 'avc' },
  });

  // Downscale offscreen canvas for crisp H.264 frames
  const encCanvas = document.createElement('canvas');
  encCanvas.width = width;
  encCanvas.height = height;
  const encCtx = encCanvas.getContext('2d');
  if (!encCtx) return null;

  // Synthesize ambient AAC audio if supported
  let audioEncoder: AudioEncoder | null = null;
  if (useAudio) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => console.error('AudioEncoder error:', err),
    });
    audioEncoder.configure({
      codec: 'mp4a.40.2',
      sampleRate: 44100,
      numberOfChannels: 1,
      bitrate: 96_000,
    });

    const sampleRate = 44100;
    const totalSamples = sampleRate * durationSeconds;
    const samples = new Float32Array(totalSamples);
    const freqs =
      audioPreset === 'lofi'
        ? [220, 261.63, 329.63, 392]
        : [261.63, 329.63, 392, 493.88];

    for (let i = 0; i < totalSamples; i++) {
      const t = i / sampleRate;
      const env =
        Math.min(t / 0.8, 1) * Math.min((durationSeconds - t) / 0.8, 1);
      let val = 0;
      for (let f = 0; f < freqs.length; f++) {
        val += Math.sin(2 * Math.PI * freqs[f] * t) / (f + 1);
      }
      samples[i] = val * 0.08 * env;
    }

    const chunkSize = 1024;
    for (let offset = 0; offset < totalSamples; offset += chunkSize) {
      const len = Math.min(chunkSize, totalSamples - offset);
      const slice = samples.subarray(offset, offset + len);
      const audioData = new AudioData({
        format: 'f32',
        sampleRate,
        numberOfFrames: len,
        numberOfChannels: 1,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: slice,
      });
      audioEncoder.encode(audioData);
      audioData.close();
    }
  }

  const totalFrames = durationSeconds * fps;
  const frameDurationUs = Math.round(1_000_000 / fps);

  for (let i = 0; i < totalFrames; i++) {
    const progress = i / totalFrames;
    const fadeAlpha = Math.min((i / fps) / 0.9, 1);
    await drawFrame(fadeAlpha, progress * Math.PI * 2);

    encCtx.clearRect(0, 0, width, height);
    encCtx.drawImage(sourceCanvas, 0, 0, width, height);

    const frame = new VideoFrame(encCanvas, {
      timestamp: i * frameDurationUs,
      duration: frameDurationUs,
    });
    videoEncoder.encode(frame, { keyFrame: i % fps === 0 });
    frame.close();

    if (i % 5 === 0) {
      onProgress(Math.round(((i + 1) / totalFrames) * 95));
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  await videoEncoder.flush();
  videoEncoder.close();

  if (audioEncoder) {
    await audioEncoder.flush();
    audioEncoder.close();
  }

  muxer.finalize();
  await drawFrame(1, 0);
  onProgress(100);

  const blob = new Blob([target.buffer], { type: 'video/mp4' });
  return { blob, ext: 'mp4' };
}
