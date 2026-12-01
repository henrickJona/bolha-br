import BolhaMapa from "./BolhaMapa";
import { getDb } from "../lib/db";
import type { RealInfluencerInput } from "./bolha/data";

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
  }));

  return <BolhaMapa realInfluencers={realInfluencers} />;
}
