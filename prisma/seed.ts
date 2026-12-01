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
  // Humor (4/4 sub-niches)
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
    nicheIndex: 0,
    subNicheIndex: 0, // Esquetes
    name: "Wue Silva",
    handle: "wuesilva",
    why: "Viralizou com vídeos curtos de humor sobre o dia a dia e é um dos maiores criadores de esquetes do TikTok brasileiro.",
    networks: [{ platform: "TikTok", followers: 19_000_000 }],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 2, // Memes
    name: "Edu Becks",
    handle: "edu.becks",
    why: "Ficou conhecido por memes e vídeos de humor que viralizam rápido nas redes.",
    networks: [
      { platform: "TikTok", followers: 3_600_000 },
      { platform: "Instagram", followers: 1_000_000 },
    ],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 3, // Reacts
    name: "Camila Pudim",
    handle: "camilapudim",
    why: "Mistura humor e beleza em vídeos de reação que bombam no TikTok e no YouTube.",
    networks: [
      { platform: "TikTok", followers: 13_000_000 },
      { platform: "YouTube", followers: 5_000_000 },
    ],
  },
  // Funk & Música (2/4)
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
    nicheIndex: 1,
    subNicheIndex: 1, // Pagode
    name: "Ferrugem",
    handle: "ferrugem",
    why: "Cantor de pagode com vários hits nas rádios e uma base enorme de fãs nas redes.",
    networks: [{ platform: "Instagram", followers: 10_000_000 }],
  },
  // Reality & BBB (2/4)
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
    nicheIndex: 2,
    subNicheIndex: 0, // BBB
    name: "Juliano Floss",
    handle: "julianofloss",
    why: "Dançarino que virou um dos ex-participantes do BBB mais seguidos do Instagram.",
    networks: [{ platform: "Instagram", followers: 7_300_000 }],
  },
  // Fitness (4/4)
  {
    nicheIndex: 3,
    subNicheIndex: 0, // Musculação
    name: "Gracyanne Barbosa",
    handle: "graoficial",
    why: "Referência em musculação no Brasil, compartilha rotina de treino pesado e dieta com os seguidores.",
    networks: [{ platform: "Instagram", followers: 13_000_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 3, // Treino em casa
    name: "Tiago Toguro",
    handle: "tiagotoguro",
    why: "Um dos maiores nomes do fisiculturismo brasileiro, com décadas de carreira ligada à musculação.",
    networks: [{ platform: "Instagram", followers: 11_300_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 1, // Corrida (aproximado: é referência fitness geral)
    name: "Paulo Muzzy",
    handle: "paulomuzzy",
    why: "Um dos maiores nomes do fitness masculino no Brasil, com conteúdo de treino e nutrição.",
    networks: [
      { platform: "Instagram", followers: 8_000_000 },
      { platform: "TikTok", followers: 3_200_000 },
      { platform: "YouTube", followers: 1_160_000 },
    ],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 2, // Yoga (aproximado: fitness geral)
    name: "Vivi Winkler",
    handle: "vivi_winkler.fit",
    why: "Influenciadora fitness que compartilha treinos e rotina saudável com os seguidores.",
    networks: [{ platform: "Instagram", followers: 5_300_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 0, // Musculação
    name: "Bella Falconi",
    handle: "bellafalconi",
    why: "Personal trainer e influenciadora fitness, referência em treino para mulheres no Brasil.",
    networks: [{ platform: "Instagram", followers: 4_100_000 }],
  },
  // Games (4/4)
  {
    nicheIndex: 4,
    subNicheIndex: 3, // Counter-Strike (aproximado: é streamer de jogos variados, não só CS)
    name: "Alanzoka",
    handle: "alanzoka",
    why: "Um dos maiores streamers de jogos variados do Brasil na Twitch, com dezenas de milhões de horas assistidas por ano.",
    networks: [{ platform: "Twitch", followers: 7_800_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft (aproximado: streamer de jogos variados e futebol)
    name: "Casimiro",
    handle: "casimiro",
    why: "Comentarista que virou um dos maiores streamers de jogos e futebol do Brasil na Twitch e no YouTube.",
    networks: [{ platform: "Instagram", followers: 4_000_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "Coreano",
    handle: "coreano",
    why: "Streamer de jogos variados na Twitch, com uma base de fãs fiel.",
    networks: [{ platform: "Twitch", followers: 500_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "PaulinhoLOKObr",
    handle: "paulinholokobr",
    why: "Streamer brasileiro de jogos variados na Twitch.",
    networks: [{ platform: "Twitch", followers: 950_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft
    name: "LuquEt4",
    handle: "luquet4",
    why: "Streamer brasileiro de jogos variados na Twitch.",
    networks: [{ platform: "Twitch", followers: 670_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 2, // Terror
    name: "Gabepeixe",
    handle: "gabepeixe",
    why: "Streamer brasileiro de jogos variados na Twitch.",
    networks: [{ platform: "Twitch", followers: 900_000 }],
  },
  // Finanças (2/4)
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
    nicheIndex: 5,
    subNicheIndex: 1, // Dívidas
    name: "Nathalia Arcuri",
    handle: "nathaliaarcuri",
    why: "Criou o canal 'Me Poupe!' ensinando a sair das dívidas e organizar as finanças de um jeito simples.",
    networks: [{ platform: "YouTube", followers: 11_300_000 }],
  },
  // Agro (1/4)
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
  // Beleza & Moda (2/4)
  {
    nicheIndex: 7,
    subNicheIndex: 0, // Maquiagem
    name: "Bianca Andrade",
    handle: "bianca",
    why: "Começou como 'Boca Rosa' fazendo tutoriais de maquiagem e expandiu para uma marca própria de beleza.",
    networks: [{ platform: "Instagram", followers: 18_700_000 }],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 3, // Skincare
    name: "Franciny Ehlke",
    handle: "francinyehlke",
    why: "Referência em skincare no Brasil, testa produtos e explica rotina de cuidados com a pele.",
    networks: [{ platform: "Instagram", followers: 19_000_000 }],
  },
  // Culinária (2/4)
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
    nicheIndex: 8,
    subNicheIndex: 1, // Comida de rua
    name: "Patrício Carvalho",
    handle: "patriciocarvalho21",
    city: "Salvador/BA",
    why: "Baiano que virou fenômeno do churrasco e da comida de rua, misturando técnica de restaurante com receitas simples.",
    networks: [{ platform: "Instagram", followers: 12_000_000 }],
  },
  // Futebol (3/4)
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
  {
    nicheIndex: 9,
    subNicheIndex: 1, // Torcedores
    name: "Luiz Filipe",
    handle: "luizfilipepl",
    why: "Cria vídeos de reação e opinião sobre futebol que viralizam entre torcedores, especialmente do Flamengo.",
    networks: [{ platform: "TikTok", followers: 900_000 }],
  },
  {
    nicheIndex: 9,
    subNicheIndex: 3, // Análise
    name: "Ícaro Análises",
    handle: "oicaroanalises",
    why: "Analista tático que explica lances e esquemas de futebol de forma simples nas redes.",
    networks: [{ platform: "Instagram", followers: 20_000 }],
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
