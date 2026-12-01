import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { NI } from "../app/components/bolha/data";
import { getChannelStats, searchChannels } from "../app/lib/youtube";

const adapter = new PrismaPg(process.env.DIRECT_URL!);
const prisma = new PrismaClient({ adapter });

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, "e")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const MIN_SUBSCRIBERS = 50_000;
const MAX_PER_SUB_NICHE = 5;

interface QueryTarget {
  nicheIndex: number;
  subNicheIndex: number;
  query: string;
}

/** One search per sub-niche. Keep this list in sync with NI in app/components/bolha/data.ts. */
const TARGETS: QueryTarget[] = [
  { nicheIndex: 0, subNicheIndex: 0, query: "esquetes comédia brasil" },
  { nicheIndex: 0, subNicheIndex: 1, query: "stand-up comedy brasil" },
  { nicheIndex: 0, subNicheIndex: 2, query: "memes humor brasil" },
  { nicheIndex: 0, subNicheIndex: 3, query: "react reação brasil" },
  { nicheIndex: 1, subNicheIndex: 0, query: "funk brasil clipe oficial" },
  { nicheIndex: 1, subNicheIndex: 1, query: "pagode brasil ao vivo" },
  { nicheIndex: 1, subNicheIndex: 2, query: "rap trap brasil" },
  { nicheIndex: 1, subNicheIndex: 3, query: "cover música brasil" },
  { nicheIndex: 2, subNicheIndex: 0, query: "bbb brasil participante vlog" },
  { nicheIndex: 2, subNicheIndex: 1, query: "a fazenda record brasil" },
  { nicheIndex: 2, subNicheIndex: 2, query: "reality show namoro brasil" },
  { nicheIndex: 2, subNicheIndex: 3, query: "ex bbb brasil vlog" },
  { nicheIndex: 3, subNicheIndex: 0, query: "musculação treino brasil" },
  { nicheIndex: 3, subNicheIndex: 1, query: "corrida de rua brasil" },
  { nicheIndex: 3, subNicheIndex: 2, query: "yoga brasil aula" },
  { nicheIndex: 3, subNicheIndex: 3, query: "treino em casa brasil" },
  { nicheIndex: 4, subNicheIndex: 0, query: "free fire brasil gameplay" },
  { nicheIndex: 4, subNicheIndex: 1, query: "minecraft brasil série" },
  { nicheIndex: 4, subNicheIndex: 2, query: "jogo de terror brasil gameplay" },
  { nicheIndex: 4, subNicheIndex: 3, query: "counter strike brasil highlights" },
  { nicheIndex: 5, subNicheIndex: 0, query: "investimentos brasil educação financeira" },
  { nicheIndex: 5, subNicheIndex: 1, query: "sair das dívidas brasil" },
  { nicheIndex: 5, subNicheIndex: 2, query: "empreendedorismo brasil" },
  { nicheIndex: 5, subNicheIndex: 3, query: "criptomoedas brasil" },
  { nicheIndex: 6, subNicheIndex: 0, query: "vida no campo fazenda brasil" },
  { nicheIndex: 6, subNicheIndex: 1, query: "sertanejo brasil clipe" },
  { nicheIndex: 6, subNicheIndex: 2, query: "rodeio brasil" },
  { nicheIndex: 6, subNicheIndex: 3, query: "agronegócio brasil" },
  { nicheIndex: 7, subNicheIndex: 0, query: "maquiagem tutorial brasil" },
  { nicheIndex: 7, subNicheIndex: 1, query: "moda brasil look" },
  { nicheIndex: 7, subNicheIndex: 2, query: "cabelo transformação brasil" },
  { nicheIndex: 7, subNicheIndex: 3, query: "skincare brasil rotina" },
  { nicheIndex: 8, subNicheIndex: 0, query: "receita rápida brasil" },
  { nicheIndex: 8, subNicheIndex: 1, query: "comida de rua brasil" },
  { nicheIndex: 8, subNicheIndex: 2, query: "confeitaria bolo brasil" },
  { nicheIndex: 8, subNicheIndex: 3, query: "receita caseira brasil" },
  { nicheIndex: 9, subNicheIndex: 0, query: "futebol freestyle brasil" },
  { nicheIndex: 9, subNicheIndex: 1, query: "torcedor brasil reação" },
  { nicheIndex: 9, subNicheIndex: 2, query: "futebol de várzea brasil" },
  { nicheIndex: 9, subNicheIndex: 3, query: "análise tática futebol brasil" },
];

function tierFor(totalReach: number): string {
  if (totalReach >= 5_000_000) return "Mega";
  if (totalReach >= 1_000_000) return "Macro";
  if (totalReach >= 100_000) return "Médio";
  return "Micro";
}

async function main() {
  const existing = await prisma.influencer.findMany({
    select: { name: true, handle: true, youtubeChannelId: true },
  });
  const existingNames = new Set(existing.map((e) => e.name.toLowerCase()));
  const existingHandles = new Set(existing.map((e) => e.handle.toLowerCase()));
  const existingChannelIds = new Set(existing.map((e) => e.youtubeChannelId).filter((id): id is string => Boolean(id)));

  let totalAdded = 0;

  for (const target of TARGETS) {
    const N = NI[target.nicheIndex];
    const S = N.s[target.subNicheIndex];
    const niche = await prisma.niche.findUnique({ where: { slug: slugify(N.n) } });
    const subNiche = niche
      ? await prisma.subNiche.findUnique({ where: { nicheId_slug: { nicheId: niche.id, slug: slugify(S[0]) } } })
      : null;
    if (!subNiche) {
      console.warn(`Skipping "${N.n} > ${S[0]}": sub-niche not found in DB (run db:seed first?)`);
      continue;
    }

    try {
      const channelIds = await searchChannels(target.query, 15);
      const stats = await getChannelStats(channelIds);
      const candidates = stats
        .filter((c) => c.subscriberCount >= MIN_SUBSCRIBERS)
        .filter((c) => !existingChannelIds.has(c.channelId))
        .filter((c) => !existingNames.has(c.title.toLowerCase()))
        .sort((a, b) => b.subscriberCount - a.subscriberCount)
        .slice(0, MAX_PER_SUB_NICHE);

      for (const c of candidates) {
        const base = (c.customUrl ?? "").replace(/^@/, "").toLowerCase() || slugify(c.title);
        let handle = base;
        let n = 1;
        while (existingHandles.has(handle)) handle = `${base}-yt${n++}`;

        existingHandles.add(handle);
        existingNames.add(c.title.toLowerCase());
        existingChannelIds.add(c.channelId);

        const totalReach = c.subscriberCount;
        await prisma.influencer.create({
          data: {
            subNicheId: subNiche.id,
            name: c.title,
            handle,
            youtubeChannelId: c.channelId,
            why: `Canal de YouTube sobre ${S[0].toLowerCase()}, encontrado via YouTube Data API.`,
            tier: tierFor(totalReach),
            totalReach,
            networks: { create: [{ platform: "YouTube", followers: c.subscriberCount }] },
          },
        });
        totalAdded++;
        console.log(`+ ${c.title} (${c.subscriberCount.toLocaleString("pt-BR")}) -> ${N.n} / ${S[0]}`);
      }
    } catch (err) {
      console.error(`Failed for "${target.query}":`, err instanceof Error ? err.message : err);
    }
  }

  console.log(`\nDone. Added ${totalAdded} new influencers from YouTube.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
