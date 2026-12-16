import { generateDailyShayaris } from './autoGenerateShayari';
import { syncPexelsCategory } from './syncStockMedia';

async function run() {
  const jobs = [
    { categorySlug: '2-line-heart-touching-shayari', mood: 'Heart Touching', isAdult: false, query: 'moody night rain aesthetic' },
    { categorySlug: 'love-shayari-in-hindi-for-girlfriend', mood: 'Romantic', isAdult: false, query: 'romantic sunset couple silhouette' },
    { categorySlug: 'sad-bewafa-shayari-in-hindi', mood: 'Sad', isAdult: false, query: 'lonely rain window dark' },
    { categorySlug: 'royal-attitude-shayari-in-hindi', mood: 'Attitude', isAdult: false, query: 'dark luxury neon car night' },
    { categorySlug: 'naughty-flirty-shayari-hindi', mood: 'Flirty', isAdult: true, query: '' },
  ];

  for (const job of jobs) {
    if (!job.isAdult && job.query && process.env.PEXELS_API_KEY) {
      await syncPexelsCategory(job.query).catch((e) =>
        console.error(`[StockSync] ${job.categorySlug} failed:`, e)
      );
    }

    if (process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY) {
      await generateDailyShayaris({
        categorySlug: job.categorySlug,
        mood: job.mood,
        isAdult: job.isAdult,
        count: 15,
      }).catch((e) =>
        console.error(`[AI] ${job.categorySlug} failed:`, e)
      );
    }
  }
}

run()
  .then(() => {
    console.log('[CronDaily] Completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[CronDaily] Fatal error:', err);
    process.exit(1);
  });
