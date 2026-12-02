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

/**
 * Exact channel titles known to be organizations, brands, leagues, TV shows/networks,
 * or news outlets rather than an individual (or small group of) content creator(s).
 * Keep this in sync with removals done directly in the database.
 */
const ORG_NAME_DENYLIST = new Set(
  [
    "1Bilhão Educação Financeira",
    "A Casa",
    "A Fazenda",
    "A Voz da Torcida",
    "ALPHA FREEFIRE",
    "Análise Verdão",
    "Bake Off Brasil",
    "Big Brother Brasil",
    "BLAST Premier CS2 Highlights",
    "Bodybuilder Gym Brasil",
    "Boom Comedy Live",
    "BRTVMAX",
    "Categoria Canal",
    "CHASE BRASIL",
    "Counter Strike Proland",
    "Crypto Minuto - Notícias cripto",
    "Culinária em Casa",
    "Dulce Delight Brasil",
    "ELITE FF",
    "Endeavor Brasil",
    "ESL Counter-Strike",
    "ESL Counter-Strike Highlights",
    "Exercício em Casa",
    "Fã de Reality",
    "Fast & Fit Brasil",
    "FitDance",
    "Frame Certo",
    "Free Fire Esports Brasil #FREEFIRE",
    "Free Fire Esports Official",
    "FUNK TV OFICIAL",
    "Futebol Freestyle TV",
    "Futebol Máximo",
    "G4 Business",
    "Garena Free Fire Brasil",
    "Garena Free Fire Global",
    "Garena Free Fire LATAM",
    "Garnier Brasil",
    "Instituto Beleza Natural",
    "Interativo Humor",
    "JOKES STAND UP COMEDY",
    "LINK TV",
    "LOUD SNICKERS FREE FIRE",
    "Mania de Corrida",
    "Manual da Corrida",
    "Max Titanium",
    "Memes BR",
    "Mercado Bitcoin",
    "Mete Brasil",
    "Minecraft",
    "Minecraft: Story Mode | The Netflix Archive",
    "Modão Sertanejo",
    "MTV Brasil",
    "Noticias Agricolas - Oficial",
    "O Brasil Que Deu Certo",
    "O EMPREENDEDOR",
    "OWTV",
    "PAGODE RESTAURA",
    "Paracatu Rural - Canal do Agronegócio ™",
    "Passo a Passo Empreendedor",
    "PBR BRAZIL",
    "Pérolas brasileiras",
    "PGL Counter-Strike Highlights",
    "Porta dos Fundos",
    "Prána Yoga",
    "Rádio Modão Sertanejo 100% Caipira  Araputanga -MT",
    "React Brasil",
    "REACT TORCEDORES FC",
    "Receitas Cook Top Brasil",
    "Rodeio AO VIVO TV",
    "Samba e Pagode ao Vivo",
    "Sentimento Tricolor",
    "Sertanejo 2020",
    "Shark Tank Brasil",
    "STEAL THE LOOK",
    "Super Maquiagem Brasil",
    "SuperVerso Brasil",
    "Táticas de Futebol",
    "TLC Brasil",
    "TopInvest Educação Financeira",
    "Torcedores da Depressão",
    "TRAP 4 GIRL",
    "Treino Certo",
    "Treinos e Rodeios",
    "Troom Troom PT",
    "123 GO! Portuguese",
    "TV Rubro Negra Reacts",
    "Várzea ao Vivo",
    "Vida De Freestyle",
    "Virou Festa",
    "Vogue Brasil",
    "WebTVBrasileira",
    "Yangfit Brasil",
    "ACR RODEIO EM TOUROS",
    "CriptoBR",
    "FREE FIRE NOTÍCIAS",
    "TotalPass Brasil",
    "Smart Fit",
  ].map((n) => n.toLowerCase().trim())
);

/** Heuristics for organizations/brands/leagues/auto-generated channels not yet in the denylist above. */
const ORG_NAME_PATTERNS: RegExp[] = [
  /-\s*topic$/i,
  /\boficial\b/i,
  /\bofficial\b/i,
  /™|®/,
  /\b(esl|pgl|blast|dreamhack|iem)\b/i,
  /\b(garena|riot games|netflix)\b/i,
  /not[ií]cias?\b/i,
  /\btroom troom\b/i,
  /\b123 go!?\b/i,
];

function isLikelyOrganization(title: string): boolean {
  const t = title.trim();
  if (ORG_NAME_DENYLIST.has(t.toLowerCase())) return true;
  return ORG_NAME_PATTERNS.some((re) => re.test(t));
}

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
        .filter((c) => !isLikelyOrganization(c.title))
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
