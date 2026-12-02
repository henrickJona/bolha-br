import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { searchGoogleNews } from "../app/lib/google-news";
import { groupAndSummarizeNews } from "../app/lib/gemini";

const adapter = new PrismaPg(process.env.DIRECT_URL!);
const prisma = new PrismaClient({ adapter });

const DELAY_MS = 4000; // stay well under the Gemini free-tier rate limit
const MAX_ARTICLES_PER_QUERY = 10;
/** Optional cap for test runs, e.g. NEWS_COLLECT_LIMIT=10 pnpm collect:news */
const LIMIT = process.env.NEWS_COLLECT_LIMIT ? Number(process.env.NEWS_COLLECT_LIMIT) : undefined;

function parsePubDate(raw: string | undefined): Date {
  const d = raw ? new Date(raw) : null;
  return d && !Number.isNaN(d.getTime()) ? d : new Date();
}

async function main() {
  const influencers = await prisma.influencer.findMany({
    select: { id: true, name: true, subNicheId: true },
    orderBy: { totalReach: "desc" },
    take: LIMIT,
  });
  const allInfluencers = await prisma.influencer.findMany({ select: { id: true, name: true } });
  const byNameLower = new Map(allInfluencers.map((i) => [i.name.toLowerCase(), i.id]));

  const existingSources = await prisma.source.findMany({ select: { url: true } });
  const seenUrls = new Set(existingSources.map((s) => s.url).filter((u): u is string => Boolean(u)));

  console.log(`Checking news for ${influencers.length} influencer(s)...`);

  let created = 0;
  for (const influencer of influencers) {
    try {
      const articles = (await searchGoogleNews(influencer.name, MAX_ARTICLES_PER_QUERY)).filter(
        (a) => !seenUrls.has(a.link)
      );
      if (articles.length < 2) continue;

      const groups = await groupAndSummarizeNews(
        influencer.name,
        articles.map((a) => ({ title: a.title, source: a.source }))
      );

      for (const group of groups) {
        const groupArticles = group.articleIndexes.map((i) => articles[i]).filter(Boolean);
        if (!groupArticles.length) continue;

        const influencerIds = new Set<string>([influencer.id]);
        for (const mentioned of group.mentionedNames ?? []) {
          const id = byNameLower.get(mentioned.toLowerCase());
          if (id) influencerIds.add(id);
        }

        const publishedAt = groupArticles.reduce(
          (latest, a) => {
            const d = parsePubDate(a.pubDate);
            return d > latest ? d : latest;
          },
          new Date(0)
        );

        await prisma.newsItem.create({
          data: {
            subNicheId: influencer.subNicheId,
            type: group.type,
            title: group.title,
            body: group.body,
            publishedAt,
            sources: { create: groupArticles.map((a) => ({ name: a.source, url: a.link })) },
            influencers: { create: [...influencerIds].map((influencerId) => ({ influencerId })) },
          },
        });
        for (const a of groupArticles) seenUrls.add(a.link);
        created++;
        console.log(`+ [${influencer.name}] ${group.title} (${groupArticles.length} fontes)`);
      }
    } catch (err) {
      console.error(`Failed for "${influencer.name}":`, err instanceof Error ? err.message : err);
    }
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }

  console.log(`\nDone. Created ${created} news item(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
