import BolhaMapa from "./BolhaMapa";
import { getDb } from "../lib/db";
import type { RealInfluencerInput, RealNewsInput, RealPollInput } from "./bolha/data";

export default async function BolhaMapaWithData() {
  const db = getDb();
  const rows = await db.influencer.findMany({
    select: {
      name: true,
      handle: true,
      city: true,
      why: true,
      tier: true,
      totalReach: true,
      imageUrl: true,
      imageCredit: true,
      imageSourceUrl: true,
      networks: { select: { platform: true, followers: true } },
      subNiche: { select: { slug: true, niche: { select: { slug: true } } } },
    },
  });

  const realInfluencers: RealInfluencerInput[] = rows.map((row) => ({
    nicheSlug: row.subNiche.niche.slug,
    subNicheSlug: row.subNiche.slug,
    name: row.name,
    handle: row.handle,
    city: row.city,
    why: row.why,
    tier: row.tier,
    totalReach: row.totalReach,
    networks: row.networks,
    imageUrl: row.imageUrl,
    imageCredit: row.imageCredit,
    imageSourceUrl: row.imageSourceUrl,
  }));

  const newsRows = await db.newsItem.findMany({
    select: {
      type: true,
      title: true,
      body: true,
      publishedAt: true,
      sources: { select: { name: true } },
      influencers: { select: { influencer: { select: { handle: true } } } },
      subNiche: { select: { slug: true, niche: { select: { slug: true } } } },
    },
    orderBy: { publishedAt: "desc" },
  });

  const now = Date.now();
  const realNews: RealNewsInput[] = newsRows.map((row) => ({
    nicheSlug: row.subNiche.niche.slug,
    subNicheSlug: row.subNiche.slug,
    type: row.type,
    title: row.title,
    body: row.body,
    minutesAgo: Math.max(0, Math.round((now - row.publishedAt.getTime()) / 60000)),
    sources: row.sources.map((s) => s.name),
    influencerHandles: row.influencers.map((i) => i.influencer.handle),
  }));

  const pollRows = await db.poll.findMany({
    where: { closesAt: { gt: new Date() } },
    select: {
      id: true,
      question: true,
      closesAt: true,
      subNiche: { select: { slug: true, niche: { select: { slug: true } } } },
      options: {
        select: { id: true, label: true, _count: { select: { votes: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const realPolls: RealPollInput[] = pollRows.map((row) => ({
    id: row.id,
    nicheSlug: row.subNiche.niche.slug,
    subNicheSlug: row.subNiche.slug,
    question: row.question,
    closesAt: row.closesAt.toISOString(),
    options: row.options.map((o) => ({ id: o.id, label: o.label, votes: o._count.votes })),
  }));

  return <BolhaMapa realInfluencers={realInfluencers} realNews={realNews} realPolls={realPolls} />;
}
