const PRODUCTION_URL = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000';

export const siteUrl = PRODUCTION_URL.replace(/\/$/, '');
export const siteName = 'Bolha BR';
export const siteDescription = 'Descubra influencers brasileiros organizados por nicho: humor, funk, BBB, fitness, games e mais. Veja o que está em alta em cada bolha, agora.';
