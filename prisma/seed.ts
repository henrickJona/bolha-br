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
  {
    nicheIndex: 0,
    subNicheIndex: 0, // Esquetes
    name: "Virginia Fonseca",
    handle: "virginia",
    why: "Uma das maiores influenciadoras do Brasil, com conteúdo de humor, família e lifestyle.",
    networks: [{ platform: "Instagram", followers: 53_600_000 }],
  },
  // Funk & Música (4/4)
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
  {
    nicheIndex: 1,
    subNicheIndex: 2, // Rap & Trap
    name: "Matuê",
    handle: "matue",
    city: "Fortaleza/CE",
    why: "Um dos maiores nomes do trap brasileiro, dono do selo 30PRAUM.",
    networks: [{ platform: "Instagram", followers: 10_300_000 }],
  },
  {
    nicheIndex: 1,
    subNicheIndex: 3, // Covers
    name: "Lord Vinheteiro",
    handle: "vinheteiro",
    why: "Famoso por covers de piano de músicas populares, com um dos maiores canais de covers do Brasil.",
    networks: [
      { platform: "YouTube", followers: 7_000_000 },
      { platform: "Instagram", followers: 2_000_000 },
    ],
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
  {
    nicheIndex: 2,
    subNicheIndex: 0, // BBB
    name: "Solange Couto",
    handle: "solangecouto",
    why: "Atriz e participante do BBB 26, uma das mais seguidas da edição.",
    networks: [{ platform: "Instagram", followers: 1_000_000 }],
  },
  {
    nicheIndex: 2,
    subNicheIndex: 0, // BBB
    name: "Marciele Albuquerque",
    handle: "marciele.albuquerque",
    why: "Participante do BBB 26 que ganhou seguidores durante o confinamento.",
    networks: [{ platform: "Instagram", followers: 806_000 }],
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
    subNicheIndex: 0, // Musculação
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
  {
    nicheIndex: 3,
    subNicheIndex: 0, // Musculação
    name: "Leo Stronda",
    handle: "leostronda",
    why: "Fisiculturista e um dos maiores influenciadores de treino pesado do Brasil.",
    networks: [{ platform: "Instagram", followers: 6_600_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 0, // Musculação
    name: "Julio Balestrin",
    handle: "juliobalestrinoficial",
    why: "Fisiculturista e treinador, um dos maiores nomes do fitness masculino no Brasil.",
    networks: [{ platform: "Instagram", followers: 6_700_000 }],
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
  {
    nicheIndex: 4,
    subNicheIndex: 3, // Counter-Strike
    name: "Gaules",
    handle: "gaules",
    why: "O maior streamer de Counter-Strike do Brasil, referência em transmissões de campeonatos de CS.",
    networks: [{ platform: "Twitch", followers: 4_300_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "NOBRU",
    handle: "NobruTV",
    why: "Um dos jogadores e criadores de conteúdo de Free Fire mais populares do Brasil.",
    networks: [{ platform: "YouTube", followers: 16_500_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "T3ddy",
    handle: "T3ddy",
    why: "Criador de conteúdo de Free Fire com um dos maiores canais do gênero no Brasil.",
    networks: [{ platform: "YouTube", followers: 19_200_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "Coringa",
    handle: "loud_coringa",
    why: "Co-fundador da LOUD e um dos streamers mais assistidos do mundo na Twitch.",
    networks: [{ platform: "Twitch", followers: 5_300_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft
    name: "rezendeevil",
    handle: "rezendeevil",
    why: "Um dos maiores canais de Minecraft e games do Brasil no YouTube.",
    networks: [{ platform: "YouTube", followers: 34_600_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft
    name: "BRKsEDU",
    handle: "BRKsEDU",
    why: "Canal de games conhecido pelas séries de Minecraft no YouTube brasileiro.",
    networks: [{ platform: "YouTube", followers: 10_000_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 2, // Terror
    name: "viniccius13",
    handle: "viniccius13",
    why: "Criador de conteúdo de games conhecido pelas reações em jogos de terror.",
    networks: [{ platform: "YouTube", followers: 6_400_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "CEROL",
    handle: "cerol",
    why: "Criador de conteúdo de games com um dos maiores canais de jogos variados do Brasil.",
    networks: [{ platform: "YouTube", followers: 7_900_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 3, // Counter-Strike
    name: "FalleN",
    handle: "fallen",
    why: "Gabriel Toledo, um dos maiores jogadores de Counter-Strike da história, ícone do CS brasileiro.",
    networks: [{ platform: "Instagram", followers: 1_000_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 3, // Counter-Strike
    name: "fnx",
    handle: "linfnx",
    why: "Lincoln Lau, ex-jogador profissional de Counter-Strike brasileiro.",
    networks: [{ platform: "Instagram", followers: 843_000 }],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 3, // Reacts
    name: "EduKof",
    handle: "edukof",
    why: "Criador de conteúdo conhecido por vlogs sobre sua rotina e transformações pessoais.",
    networks: [{ platform: "Instagram", followers: 3_150_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 2, // Terror
    name: "Davy Jones",
    handle: "odavyjones",
    why: "Criador de conteúdo de games, um dos influenciadores de games mais conhecidos do Brasil.",
    networks: [{ platform: "Instagram", followers: 1_200_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft (aproximado: jogos variados/GTA RP)
    name: "Robin Hood Gamer",
    handle: "RobinHoodGamer1",
    why: "Um dos maiores canais de games do Brasil, com conteúdo de jogos variados.",
    networks: [{ platform: "YouTube", followers: 22_600_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire (aproximado: jogos variados/GTA RP)
    name: "Mateus Erd",
    handle: "OMateusErd",
    why: "Criador de conteúdo de games com um dos maiores canais de jogos variados do Brasil.",
    networks: [{ platform: "YouTube", followers: 13_800_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 0, // Free Fire
    name: "BETO GAMER",
    handle: "BETOGAMER10",
    why: "Criador de conteúdo de games focado em Free Fire e jogos variados.",
    networks: [{ platform: "YouTube", followers: 11_000_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 2, // Terror (aproximado: jogos retrô/variados)
    name: "BaixaMemoria",
    handle: "BaixaMemoria",
    why: "Canal de games brasileiro com conteúdo de jogos variados e nostalgia gamer.",
    networks: [{ platform: "YouTube", followers: 5_400_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft (aproximado: GTA RP/variados)
    name: "Bistecone",
    handle: "bisteconee",
    why: "Streamer brasileiro conhecido por lives diárias de jogos variados na Twitch.",
    networks: [
      { platform: "Twitch", followers: 2_074_000 },
      { platform: "Instagram", followers: 2_000_000 },
    ],
  },
  // Finanças (4/4)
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
  {
    nicheIndex: 5,
    subNicheIndex: 0, // Investimentos
    name: "Eduardo Feldberg",
    handle: "eduardofeldberg",
    why: "Educador financeiro com conteúdo sobre investimentos e mercado para o público geral.",
    networks: [{ platform: "Instagram", followers: 3_600_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 0, // Investimentos
    name: "Tiago Reis",
    handle: "tiagogreis",
    why: "Analista de investimentos, fundador de uma das maiores casas de análise do Brasil.",
    networks: [{ platform: "Instagram", followers: 1_700_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 0, // Investimentos
    name: "Charles Mendlowicz",
    handle: "charles.wicz",
    why: "Criador de conteúdo sobre investimentos e mercado financeiro.",
    networks: [{ platform: "Instagram", followers: 791_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 1, // Dívidas
    name: "Nath Finanças",
    handle: "nathfinancas",
    why: "Ensina organização financeira e como sair das dívidas de um jeito acessível.",
    networks: [{ platform: "Instagram", followers: 1_100_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 1, // Dívidas
    name: "Papai Financeiro",
    handle: "papaifinanceiro",
    why: "Fala sobre orçamento familiar e como sair das dívidas com linguagem simples.",
    networks: [{ platform: "Instagram", followers: 1_400_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 2, // Empreender
    name: "Gustavo Cerbasi",
    handle: "gustavocerbasi",
    why: "Consultor e autor de best-sellers sobre educação financeira e empreendedorismo.",
    networks: [{ platform: "Instagram", followers: 1_800_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 3, // Cripto
    name: "Raul Sena",
    handle: "oraulsena",
    why: "Cria conteúdo sobre criptomoedas e investimentos digitais.",
    networks: [{ platform: "Instagram", followers: 1_100_000 }],
  },
  // Agro (2/4)
  {
    nicheIndex: 6,
    subNicheIndex: 1, // Sertanejo
    name: "Jorge & Mateus",
    handle: "jorgeemateus",
    why: "Uma das duplas sertanejas mais seguidas do Brasil, com décadas de carreira e shows lotados.",
    networks: [{ platform: "Instagram", followers: 18_000_000 }],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 1, // Sertanejo
    name: "Henrique & Juliano",
    handle: "henriqueejuliano",
    why: "Dupla sertaneja com vários hits e uma das maiores bases de fãs do gênero.",
    networks: [{ platform: "Instagram", followers: 14_000_000 }],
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
    nicheIndex: 6,
    subNicheIndex: 0, // Vida no campo
    name: "Richard Rasmussen",
    handle: "richardselvagem",
    why: "Biólogo e apresentador que mostra expedições pela natureza e vida selvagem pelo Brasil.",
    networks: [{ platform: "Instagram", followers: 4_000_000 }],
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
  {
    nicheIndex: 7,
    subNicheIndex: 1, // Moda
    name: "Marina Ruy Barbosa",
    handle: "marinarbarbosa",
    why: "Atriz e uma das maiores influenciadoras de moda do Brasil no Instagram.",
    networks: [{ platform: "Instagram", followers: 40_300_000 }],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 1, // Moda
    name: "Gisele Bündchen",
    handle: "gisele",
    why: "Uma das top models brasileiras mais conhecidas do mundo, com forte presença de moda nas redes.",
    networks: [{ platform: "Instagram", followers: 23_200_000 }],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 2, // Cabelo
    name: "Rodrigo Cintra",
    handle: "rodrigocintra",
    why: "Cabeleireiro e empresário, referência em transformação capilar no Brasil.",
    networks: [{ platform: "Instagram", followers: 5_000_000 }],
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
  {
    nicheIndex: 8,
    subNicheIndex: 0, // Receitas rápidas
    name: "Tastemade Brasil",
    handle: "tastemadebr",
    why: "Canal de receitas rápidas e práticas em vídeos curtos, um dos maiores de gastronomia do Brasil.",
    networks: [{ platform: "Instagram", followers: 3_300_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 1, // Comida de rua
    name: "Henrique Fogaça",
    handle: "henrique_fogaca74",
    why: "Chef e jurado de TV conhecido também por hambúrgueres e comida de rua.",
    networks: [{ platform: "Instagram", followers: 4_900_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 1, // Comida de rua
    name: "Netão Bom Beef",
    handle: "netaobombeef",
    why: "Criador de conteúdo de churrasco e comida de rua.",
    networks: [{ platform: "Instagram", followers: 2_100_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 2, // Confeitaria
    name: "Paola Carosella",
    handle: "paolacarosella",
    why: "Chef e ex-jurada de MasterChef Brasil, referência em gastronomia no país.",
    networks: [{ platform: "Instagram", followers: 5_400_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 2, // Confeitaria
    name: "Bela Gil",
    handle: "belagil",
    why: "Referência em culinária saudável e natural no Brasil.",
    networks: [{ platform: "Instagram", followers: 1_700_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 3, // Comida de vó
    name: "Edu Guedes",
    handle: "eduguedesoficial",
    why: "Apresentador e cozinheiro com décadas de receitas caseiras na TV e nas redes.",
    networks: [{ platform: "Instagram", followers: 4_000_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 3, // Comida de vó
    name: "Érick Jacquin",
    handle: "erickjacquin",
    why: "Chef francês radicado no Brasil, jurado de MasterChef Brasil.",
    networks: [{ platform: "Instagram", followers: 4_200_000 }],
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
  // Segunda leva, pesquisada com o ChatGPT e verificada manualmente (nomes/números checados por busca antes de entrar aqui)
  {
    nicheIndex: 2,
    subNicheIndex: 0, // BBB
    name: "Gil do Vigor",
    handle: "gildovigor",
    why: "Economista e ex-participante do BBB, um dos nomes mais seguidos saídos do programa.",
    networks: [{ platform: "Instagram", followers: 15_200_000 }],
  },
  {
    nicheIndex: 2,
    subNicheIndex: 3, // Pós-reality
    name: "Matteus Amaral",
    handle: "bahmatteus",
    city: "Alegrete/RS",
    why: "Venceu o BBB 24 e seguiu criando conteúdo após o programa.",
    networks: [{ platform: "Instagram", followers: 4_000_000 }],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 1, // Sertanejo
    name: "Ana Castela",
    handle: "anacastelacantora",
    why: "Cantora sertaneja conhecida como 'Boiadeira', uma das maiores do gênero atualmente.",
    networks: [{ platform: "Instagram", followers: 25_000_000 }],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 1, // Sertanejo
    name: "Gustavo Mioto",
    handle: "gustavomioto",
    why: "Cantor sertanejo com vários hits e uma base grande de fãs nas redes.",
    networks: [{ platform: "Instagram", followers: 9_000_000 }],
  },
  {
    nicheIndex: 1,
    subNicheIndex: 2, // Rap & Trap
    name: "Orochi",
    handle: "orochi",
    city: "Rio de Janeiro/RJ",
    why: "Rapper brasileiro com forte presença no trap e no rap nacional.",
    networks: [{ platform: "Instagram", followers: 9_000_000 }],
  },
  {
    nicheIndex: 1,
    subNicheIndex: 0, // Funk
    name: "MC Ryan SP",
    handle: "imcryansp",
    city: "São Paulo/SP",
    why: "Um dos maiores nomes do funk paulista atual, com vários hits.",
    networks: [{ platform: "Instagram", followers: 15_400_000 }],
  },
  {
    nicheIndex: 1,
    subNicheIndex: 1, // Pagode
    name: "Dilsinho",
    handle: "dilsinho",
    city: "Rio de Janeiro/RJ",
    why: "Cantor de pagode romântico com vários hits nas rádios.",
    networks: [{ platform: "Instagram", followers: 8_000_000 }],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 1, // Moda
    name: "Camila Coelho",
    handle: "camilacoelho",
    why: "Influenciadora brasileira de moda e beleza com projeção internacional.",
    networks: [{ platform: "Instagram", followers: 10_400_000 }],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 0, // Maquiagem
    name: "Mari Maria",
    handle: "marimaria",
    why: "Uma das maiores influenciadoras de maquiagem do Brasil, com marca própria.",
    networks: [{ platform: "Instagram", followers: 20_800_000 }],
  },
  {
    nicheIndex: 7,
    subNicheIndex: 0, // Maquiagem
    name: "Bruna Tavares",
    handle: "brunatavares",
    city: "São Paulo/SP",
    why: "Maquiadora e empresária, dona de marca própria de maquiagem.",
    networks: [{ platform: "Instagram", followers: 3_800_000 }],
  },
  {
    nicheIndex: 8,
    subNicheIndex: 2, // Confeitaria
    name: "Isamara Amâncio",
    handle: "isamaraamancio",
    why: "Professora de confeitaria com décadas de experiência, ensina receitas caseiras.",
    networks: [{ platform: "Instagram", followers: 1_000_000 }],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 0, // Esquetes
    name: "Dani Calabresa",
    handle: "danicalabresa",
    why: "Humorista conhecida por personagens e esquetes na TV e nas redes.",
    networks: [{ platform: "Instagram", followers: 5_400_000 }],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 1, // Stand-up
    name: "Afonso Padilha",
    handle: "oafonsopadilha",
    why: "Comediante de stand-up com shows e cortes que viralizam nas redes.",
    networks: [{ platform: "Instagram", followers: 4_000_000 }],
  },
  {
    nicheIndex: 9,
    subNicheIndex: 1, // Torcedores
    name: "Fred Bruno",
    handle: "fred",
    why: "Ex-jogador de futsal que virou apresentador e criador de conteúdo sobre esportes.",
    networks: [{ platform: "Instagram", followers: 11_000_000 }],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 2, // Memes
    name: "Bode Gaiato",
    handle: "bodegaiato",
    city: "Caruaru/PE",
    why: "Página de humor com um bode como personagem, referência no humor nordestino.",
    networks: [{ platform: "Instagram", followers: 5_000_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft
    name: "AuthenticGames",
    handle: "authenticgames",
    why: "Um dos maiores canais de Minecraft do Brasil, com séries e roteiros sem palavrão.",
    networks: [{ platform: "YouTube", followers: 20_100_000 }],
  },
  {
    nicheIndex: 4,
    subNicheIndex: 1, // Minecraft
    name: "Jazzghost",
    handle: "julianoab",
    why: "Criador de conteúdo conhecido por gameplay e reações em vídeos de Minecraft.",
    networks: [{ platform: "Instagram", followers: 825_000 }],
  },
  {
    nicheIndex: 5,
    subNicheIndex: 2, // Empreender
    name: "Flávio Augusto",
    handle: "geracaodevalor",
    why: "Empresário fundador da Wise Up, fala sobre negócios e empreendedorismo na página 'Geração de Valor'.",
    networks: [{ platform: "Instagram", followers: 4_500_000 }],
  },
  {
    nicheIndex: 1,
    subNicheIndex: 3, // Covers
    name: "Gabi Luthai",
    handle: "gabiluthai",
    why: "Uma das cantoras de covers mais conhecidas do YouTube brasileiro.",
    networks: [{ platform: "YouTube", followers: 3_000_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 3, // Treino em casa
    name: "Carol Borba",
    handle: "carolborba",
    why: "Personal trainer que ensina treinos práticos para fazer em casa.",
    networks: [
      { platform: "Instagram", followers: 2_400_000 },
      { platform: "YouTube", followers: 5_930_000 },
    ],
  },
  // Terceira leva: pedidos específicos do usuário, verificados antes de entrar
  {
    nicheIndex: 2,
    subNicheIndex: 1, // A Fazenda
    name: "Rico Melquiades",
    handle: "ricomelquiades",
    why: "Venceu A Fazenda 13 e é um dos peões mais populares da história do reality nas redes.",
    networks: [{ platform: "Instagram", followers: 2_900_000 }],
  },
  {
    nicheIndex: 2,
    subNicheIndex: 2, // Namoro
    name: "Carol & Radamés",
    handle: "casalfurlan",
    why: "Casal campeão do Power Couple Brasil 7.",
    networks: [{ platform: "Instagram", followers: 5_128 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 1, // Corrida
    name: "Paulo André",
    handle: "iampauloandre",
    why: "Velocista olímpico e ex-BBB, um dos atletas de corrida mais seguidos do Brasil.",
    networks: [{ platform: "Instagram", followers: 2_300_000 }],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 2, // Rodeio
    name: "Starley Rezende",
    handle: "starley_rezende",
    why: "Cria conteúdo sobre cavalos, rodeio e vida de fazenda.",
    networks: [{ platform: "Instagram", followers: 216_000 }],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 2, // Rodeio
    name: "Odorico Reis",
    handle: "odoricoreis",
    why: "Criador de conteúdo sobre rodeio e cultura agro.",
    networks: [{ platform: "Instagram", followers: 2_000_000 }],
  },
  {
    nicheIndex: 6,
    subNicheIndex: 3, // Agronegócio
    name: "Gabriela Genz",
    handle: "gabriela_genz",
    city: "Mercedes/PR",
    why: "Engenheira agrônoma e produtora rural que fala sobre tecnologia e gestão no agronegócio.",
    networks: [{ platform: "Instagram", followers: 115_000 }],
  },
  {
    nicheIndex: 3,
    subNicheIndex: 0, // Musculação
    name: "Renato Cariani",
    handle: "renato_cariani",
    why: "Fisiculturista profissional, um dos maiores nomes do bodybuilding brasileiro.",
    networks: [{ platform: "Instagram", followers: 11_400_000 }],
  },
  {
    nicheIndex: 0,
    subNicheIndex: 3, // Reacts
    name: "Jon Vlogs",
    handle: "jonvlogs",
    why: "Um dos influenciadores brasileiros mais seguidos, com vlogs do dia a dia e viagens.",
    networks: [{ platform: "Instagram", followers: 22_000_000 }],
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
