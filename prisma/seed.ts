import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { NI } from "../app/components/bolha/data";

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

interface SeedNetwork {
  platform: string;
  followers: number;
}

interface SeedInfluencer {
  nicheIndex: number;
  subNicheIndex: number;
  name: string;
  handle: string;
  city?: string;
  why: string;
  networks: SeedNetwork[];
}

/**
 * Real influencers, one per niche, researched via web search (Dec 2026).
 * Follower counts are approximate snapshots from that research, not live
 * data — the real-time numbers will come from the platform collectors
 * (YouTube Data API, Twitch Helix API, etc.) built next.
 */
const REAL_INFLUENCERS: SeedInfluencer[] = [
  {
    nicheIndex: 0,
    subNicheIndex: 1, // Stand-up
    name: "Whindersson Nunes",
    handle: "whinderssonnunes",
    city: "Teresina/PI",
    why: "Ficou famoso com vídeos de humor no YouTube ainda adolescente e hoje é um dos maiores nomes do stand-up no Brasil.",
    networks: [{ platform: "Instagram", followers: 56_000_000 }],
  },
  {
    nicheIndex: 1,
    subNicheIndex: 0, // Funk
    name: "Anitta",
    handle: "anitta",
    city: "Rio de Janeiro/RJ",
    why: "Começou cantando funk no Rio de Janeiro e se tornou uma das maiores popstars brasileiras, com turnês internacionais.",
    networks: [{ platform: "Instagram", followers: 62_600_000 }],
  },
  {
    nicheIndex: 2,
    subNicheIndex: 3, // Pós-reality
    name: "Juliette Freire",
    handle: "juliette.freire",
    city: "Campina Grande/PB",
    why: "Venceu o BBB 21 como a mais votada da história do programa e virou cantora e empresária.",
    networks: [{ platform: "Instagram", followers: 16_900_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 0, // Musculação
    name: "Gracyanne Barbosa",
    handle: "graoficial",
    why: "Referência em musculação no Brasil, compartilha rotina de treino pesado e dieta com os seguidores.",
    networks: [{ platform: "Instagram", followers: 13_000_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 3, // Counter-Strike (aproximado: é streamer de jogos variados, não só CS)
    name: "Alanzoka",
    handle: "alanzoka",
    why: "Um dos maiores streamers de jogos variados do Brasil na Twitch, com dezenas de milhões de horas assistidas por ano.",
    networks: [{ platform: "Twitch", followers: 7_800_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 0, // Investimentos
    name: "Thiago Nigro",
    handle: "thiago.nigro",
    why: "Criou o canal 'O Primo Rico' ensinando investimentos e virou um dos maiores educadores financeiros do país.",
    networks: [
      { platform: "Instagram", followers: 6_100_000 },
      { platform: "YouTube", followers: 7_000_000 },
    ],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 0, // Vida no campo
    name: "Jacques Vanier",
    handle: "jacquesvanier",
    why: "Viralizou mostrando o estilo 'agroboy' do interior de Goiás e hoje é um dos maiores nomes do agro nas redes.",
    networks: [
      { platform: "Instagram", followers: 9_200_000 },
      { platform: "TikTok", followers: 6_500_000 },
      { platform: "YouTube", followers: 1_550_000 },
    ],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 0, // Maquiagem
    name: "Bianca Andrade",
    handle: "bianca",
    why: "Começou como 'Boca Rosa' fazendo tutoriais de maquiagem e expandiu para uma marca própria de beleza.",
    networks: [{ platform: "Instagram", followers: 18_700_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 0, // Receitas rápidas
    name: "Cheff Otto",
    handle: "cheffotto",
    why: "Descomplica receitas de restaurante em vídeos curtos, misturando culinária com entretenimento.",
    networks: [
      { platform: "YouTube", followers: 11_000_000 },
      { platform: "Instagram", followers: 2_000_000 },
    ],
  },
  {
    nicheIndex: 9,
    subNicheIndex: 0, // Freestyle
    name: "Luva de Pedreiro",
    handle: "luvadepedreiro",
    city: "Serrinha/BA",
    why: "Viralizou fazendo embaixadinhas usando luvas de pedreiro e hoje é o maior nome do futebol freestyle do Brasil.",
    networks: [
      { platform: "Instagram", followers: 21_000_000 },
      { platform: "TikTok", followers: 24_500_000 },
    ],
  },
];

function tierFor(totalReach: number): string {
  if (totalReach >= 5_000_000) return "Mega";
  if (totalReach >= 1_000_000) return "Macro";
  if (totalReach >= 100_000) return "Médio";
  return "Micro";
}

async function main() {
  for (const N of NI) {
    const niche = await prisma.niche.upsert({
      where: { slug: slugify(N.n) },
      update: { name: N.n, color: N.c, platforms: N.p },
      create: { slug: slugify(N.n), name: N.n, color: N.c, platforms: N.p },
    });

    for (const S of N.s) {
      await prisma.subNiche.upsert({
        where: { nicheId_slug: { nicheId: niche.id, slug: slugify(S[0]) } },
        update: { name: S[0] },
        create: { nicheId: niche.id, slug: slugify(S[0]), name: S[0] },
      });
    }
  }

  for (const inf of REAL_INFLUENCERS) {
    const N = NI[inf.nicheIndex];
    const S = N.s[inf.subNicheIndex];
    const subNiche = await prisma.subNiche.findFirstOrThrow({
      where: { slug: slugify(S[0]), niche: { slug: slugify(N.n) } },
    });

    const totalReach = inf.networks.reduce((sum, n) => sum + n.followers, 0);

    const influencer = await prisma.influencer.upsert({
      where: { handle: inf.handle },
      update: {
        name: inf.name,
        city: inf.city,
        why: inf.why,
        tier: tierFor(totalReach),
        totalReach,
        subNicheId: subNiche.id,
      },
      create: {
        name: inf.name,
        handle: inf.handle,
        city: inf.city,
        why: inf.why,
        tier: tierFor(totalReach),
        totalReach,
        subNicheId: subNiche.id,
      },
    });

    for (const net of inf.networks) {
      await prisma.influencerNetwork.upsert({
        where: { influencerId_platform: { influencerId: influencer.id, platform: net.platform } },
        update: { followers: net.followers },
        create: { influencerId: influencer.id, platform: net.platform, followers: net.followers },
      });
    }
  }

  console.log(`Seeded ${NI.length} niches/sub-niches and ${REAL_INFLUENCERS.length} real influencers.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
