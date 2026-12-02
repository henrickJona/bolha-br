/* Sample data and pure functions for the bubble map (no DOM).
   Ported 1:1 from the prototype in prototype/index.html. */

export type SubNiche = [name: string, examples: string[]];

export interface Niche {
  n: string;
  c: string;
  p: string[];
  s: SubNiche[];
}

export interface NewsItem {
  ni: number;
  si: number;
  ty: string;
  m: number;
  title: string;
  body: string;
  src: string[];
  who: number[];
}

export interface Influencer {
  ni: number;
  si: number;
  i: number;
  q: number;
  r: number;
  x: number;
  y: number;
  N: Niche;
  S: SubNiche;
  name: string;
  ini: string;
  handle: string;
  city: string;
  why: string;
  isReal: boolean;
  nets: { p: string; v: number }[];
  total: number;
  tier: string;
  eng: string;
  imageUrl: string | null;
  imageCredit: string | null;
  imageSourceUrl: string | null;
}

export const NI: Niche[] = [
  { n: 'Humor', c: '#ffb020', p: ['TikTok', 'Instagram', 'YouTube'], s: [
    ['Esquetes', ['Esquetes imitando o grupo da família no WhatsApp', 'Série de vídeos “tipos de cliente” que viralizou']],
    ['Stand-up', ['Um trecho de show passou de 10 milhões de views', 'Especial de comédia gravado na própria cidade virou hit']],
    ['Memes', ['Uma reação que virou figurinha em todo o Brasil', 'Página de memes que cresceu comentando novela']],
    ['Reacts', ['Reagindo a vídeos antigos com comentários ácidos', 'Cortes das lives de react bombaram no TikTok']] ] },
  { n: 'Funk & Música', c: '#ff4d8d', p: ['Instagram', 'TikTok', 'YouTube'], s: [
    ['Funk', ['Um hit que virou trend de dança no TikTok', 'Estourou num baile e o clipe explodiu']],
    ['Pagode', ['Roda de pagode em casa que viralizou', 'Cover acústico que virou trend']],
    ['Rap & Trap', ['Batalha de rima que viralizou', 'Faixa de estreia entrou nas paradas']],
    ['Covers', ['Covers no metrô que rodaram o país', 'Versões em forró de hits gringos']] ] },
  { n: 'Reality & BBB', c: '#b07cff', p: ['Instagram', 'X', 'TikTok'], s: [
    ['BBB', ['Saiu do BBB como favorito do público', 'Uma frase no confinamento virou meme nacional']],
    ['A Fazenda', ['Protagonizou uma briga histórica no reality rural', 'Voltou da roça com milhões de novos seguidores']],
    ['Namoro', ['Casal formado no programa que seguiu junto', 'Treta no reality de namoro dominou o X']],
    ['Pós-reality', ['Virou apresentador depois do reality', 'Lançou marca própria após o programa']] ] },
  { n: 'Fitness', c: '#2fd27a', p: ['Instagram', 'YouTube', 'TikTok'], s: [
    ['Musculação', ['Mostrou a transformação de um ano de treino', 'Dicas de treino com humor na academia']],
    ['Corrida', ['Correu maratonas em todas as capitais', 'Desafio de correr 5 km por dia durante um ano']],
    ['Yoga', ['Rotina de yoga de 10 minutos pela manhã', 'Conteúdo calmo sobre sono e respiração']],
    ['Treino em casa', ['Treinos sem equipamento usando móveis da casa', 'Desafio de 30 dias com milhares de seguidores']] ] },
  { n: 'Games', c: '#3db8ff', p: ['Twitch', 'YouTube', 'TikTok'], s: [
    ['Free Fire', ['Lives de Free Fire com milhares de pessoas ao vivo', 'Jogadas impossíveis que viraram cortes']],
    ['Minecraft', ['Série de sobrevivência com capítulos semanais', 'Construiu uma cidade brasileira inteira no jogo']],
    ['Terror', ['Reações exageradas jogando terror', 'Gameplay de terror com narração engraçada']],
    ['Counter-Strike', ['Ex-pro player que virou narrador de CS', 'Clutches impossíveis que viraram cortes']],
    ['LoL', ['Ex-pro player que virou streamer de League of Legends', 'Live de ranked que vira corte viral']] ] },
  { n: 'Finanças', c: '#00d1b2', p: ['YouTube', 'Instagram', 'X'], s: [
    ['Investimentos', ['Explicou investimentos com linguagem de bar', 'Carteira pública acompanhada pelos seguidores']],
    ['Dívidas', ['Mostrou como saiu das dívidas', 'Planilhas simples de orçamento para família']],
    ['Empreender', ['Contou como abriu um negócio com pouco dinheiro', 'Bastidores de uma loja que cresceu na internet']],
    ['Cripto', ['Fios sobre golpes com cripto viralizaram', 'Explicações simples sobre blockchain']] ] },
  { n: 'Agro', c: '#d8b25a', p: ['Instagram', 'TikTok', 'YouTube'], s: [
    ['Vida no campo', ['A rotina na fazenda virou fenômeno', 'Vídeos cuidando dos animais ao amanhecer']],
    ['Sertanejo', ['Cantando sertanejo em cima do trator', 'Dupla que estourou com uma moda de viola']],
    ['Rodeio', ['Vídeos de rodeio e montaria', 'Narrações de rodeio cheias de bordões']],
    ['Agronegócio', ['Explica o agro para quem é da cidade', 'Mostra máquinas e tecnologia no campo']] ] },
  { n: 'Beleza & Moda', c: '#ff7a59', p: ['Instagram', 'TikTok', 'YouTube'], s: [
    ['Maquiagem', ['Tutoriais com produtos de farmácia', 'Transformações de maquiagem artística']],
    ['Moda', ['Looks montados com peças de brechó', 'Dicas de estilo com orçamento baixo']],
    ['Cabelo', ['Transição capilar acompanhada pelos seguidores', 'Penteados para cabelo crespo e cacheado']],
    ['Skincare', ['Testa produtos famosos sem filtro', 'Rotina de cuidados explicada de forma simples']] ] },
  { n: 'Culinária', c: '#ffd23f', p: ['Instagram', 'TikTok', 'YouTube'], s: [
    ['Receitas rápidas', ['Marmitas da semana com pouco dinheiro', 'Receitas em 1 minuto no TikTok']],
    ['Comida de rua', ['Provando comida de rua pelo Brasil', 'Avaliações sinceras de lanchonetes']],
    ['Confeitaria', ['Bolos que parecem objetos de verdade', 'Doces para vender e fazer renda extra']],
    ['Comida de vó', ['Receitas de família com sotaque carregado', 'Vó que cozinha ao vivo com os netos']] ] },
  { n: 'Futebol', c: '#7ee081', p: ['Instagram', 'YouTube', 'X'], s: [
    ['Freestyle', ['Embaixadinhas em lugares inusitados', 'Desafios de habilidade com jogadores famosos']],
    ['Torcedores', ['Comentários sinceros sobre o seu time', 'Reações desesperadas durante os jogos']],
    ['Várzea', ['Narra pelada de várzea como final de Copa', 'Mostra os craques do futebol de bairro']],
    ['Análise', ['Análises táticas desenhadas na prancheta', 'Ex-jogador da base que virou comentarista']] ] },
];

/* sample news: who = influencer's position in the bubble (0 = the biggest) */
export const NEWS: NewsItem[] = [
  { ni: 4, si: 3, ty: 'Ao vivo', m: 8, title: 'Major de CS: time brasileiro avança aos playoffs', body: '{a} narrou o jogo decisivo para mais de 300 mil pessoas na Twitch.', src: ['Twitch', 'Site de esports'], who: [0] },
  { ni: 4, si: 3, ty: 'Anúncio', m: 35, title: '{a} desiste da aposentadoria', body: 'Em live, disse que segue jogando em 2027. O clipe passou de 2 milhões de views no X.', src: ['X', 'Site de esports', 'YouTube'], who: [1] },
  { ni: 4, si: 3, ty: 'Polêmica', m: 120, title: 'Indiretas entre {a} e {b} após a eliminação', body: 'A troca de posts no X virou assunto entre os fãs de CS.', src: ['X', 'Portal de notícias'], who: [3, 5] },
  { ni: 4, si: 0, ty: 'Trend', m: 60, title: 'Nova temporada do Free Fire lota as lives', body: '{a} bateu o próprio recorde de espectadores simultâneos.', src: ['Twitch', 'YouTube'], who: [0] },
  { ni: 4, si: 2, ty: 'Viral', m: 180, title: 'Susto de {a} em jogo de terror viraliza', body: 'O corte passou de 5 milhões de views no TikTok em um dia.', src: ['TikTok', 'X'], who: [2] },
  { ni: 0, si: 0, ty: 'Viral', m: 25, title: 'Esquete de {a} vira meme nacional', body: 'O bordão do vídeo já aparece em 40 mil posts no TikTok.', src: ['TikTok', 'X'], who: [0] },
  { ni: 0, si: 1, ty: 'Anúncio', m: 240, title: '{a} anuncia turnê de stand-up', body: 'Shows em 12 capitais; os ingressos esgotaram em duas horas.', src: ['Instagram', 'Portal de notícias'], who: [1] },
  { ni: 0, si: 3, ty: 'Collab', m: 90, title: '{a} e {b} gravam react juntos', body: 'Primeira collab dos dois canais, com 80 mil pessoas ao vivo.', src: ['YouTube', 'Twitch'], who: [0, 2] },
  { ni: 1, si: 0, ty: 'Trend', m: 50, title: 'Música de {a} lidera trend de dança', body: 'Mais de 1 milhão de vídeos usaram o áudio nesta semana.', src: ['TikTok', 'Spotify'], who: [0] },
  { ni: 1, si: 2, ty: 'Lançamento', m: 300, title: '{a} lança álbum de estreia', body: 'Entrou no top 10 das plataformas no primeiro dia.', src: ['Spotify', 'Portal de notícias'], who: [1] },
  { ni: 2, si: 0, ty: 'Ao vivo', m: 15, title: 'Paredão da semana domina o X', body: '{a} e {b} disputam a eliminação; a hashtag lidera os assuntos do momento.', src: ['X', 'Portal de notícias'], who: [0, 1] },
  { ni: 2, si: 3, ty: 'Anúncio', m: 400, title: '{a} vai apresentar programa no streaming', body: 'Ex-participante comanda a nova atração a partir de janeiro.', src: ['Instagram', 'Portal de notícias'], who: [0] },
  { ni: 3, si: 1, ty: 'Desafio', m: 140, title: '{a} completa maratona em todas as capitais', body: 'A última prova foi transmitida ao vivo no Instagram.', src: ['Instagram', 'YouTube'], who: [0] },
  { ni: 3, si: 3, ty: 'Trend', m: 600, title: 'Desafio de 30 dias de {a} volta a viralizar', body: 'Mais de 200 mil pessoas postaram o dia 1.', src: ['TikTok', 'Instagram'], who: [1] },
  { ni: 5, si: 0, ty: 'Polêmica', m: 75, title: 'Dica de investimento de {a} gera debate', body: 'Especialistas responderam no X e o vídeo ganhou um aviso.', src: ['X', 'YouTube'], who: [0] },
  { ni: 5, si: 3, ty: 'Alerta', m: 200, title: '{a} expõe novo golpe com cripto', body: 'O fio com o passo a passo do golpe passou de 1 milhão de visualizações.', src: ['X', 'Portal de notícias'], who: [1] },
  { ni: 6, si: 1, ty: 'Lançamento', m: 330, title: '{a} lança moda de viola gravada no curral', body: 'O clipe entrou nos mais ouvidos do sertanejo.', src: ['YouTube', 'Spotify'], who: [0] },
  { ni: 6, si: 2, ty: 'Ao vivo', m: 45, title: '{a} transmite a final de um rodeio', body: 'A live passou de 90 mil pessoas no Instagram.', src: ['Instagram', 'YouTube'], who: [1] },
  { ni: 7, si: 0, ty: 'Lançamento', m: 160, title: '{a} lança linha própria de maquiagem', body: 'Os primeiros kits esgotaram em 20 minutos.', src: ['Instagram', 'Portal de notícias'], who: [0] },
  { ni: 7, si: 2, ty: 'Viral', m: 500, title: 'Tutorial de {a} para cachos viraliza', body: 'Mais de 3 milhões de visualizações no TikTok.', src: ['TikTok', 'Instagram'], who: [3] },
  { ni: 8, si: 1, ty: 'Viral', m: 110, title: '{a} avalia lanchonete e a fila dobra', body: 'O dono agradeceu em vídeo depois que os seguidores lotaram o lugar.', src: ['TikTok', 'Instagram'], who: [0] },
  { ni: 9, si: 1, ty: 'Ao vivo', m: 30, title: 'React de {a} ao clássico bomba', body: 'A live passou de 150 mil pessoas durante o jogo.', src: ['YouTube', 'Twitch'], who: [0] },
  { ni: 9, si: 3, ty: 'Polêmica', m: 220, title: 'Análise de {a} sobre a arbitragem divide torcidas', body: 'O vídeo virou assunto no X.', src: ['X', 'YouTube'], who: [1] },
];

export const TYC: Record<string, string> = { 'Ao vivo': '#ff5a4f', Anúncio: '#ffd23f', Polêmica: '#ff8a3d', Trend: '#3db8ff', Viral: '#b07cff', Collab: '#2fd27a', Lançamento: '#7ee081', Desafio: '#00d1b2', Alerta: '#ff5a4f', Notícia: '#9aa4b2' };
export const PC: Record<string, string> = { Instagram: '#e1306c', TikTok: '#69c9d0', YouTube: '#ff3b30', X: '#c9ced4', Twitch: '#9146ff' };

export const ago = (m: number) => (m < 60 ? `há ${m} min` : `há ${Math.round(m / 60)} h`);

const FN = ['Ana', 'Bia', 'Caio', 'Duda', 'Enzo', 'Gabi', 'Igor', 'Júlia', 'Lari', 'Léo', 'Lucas', 'Malu', 'Nath', 'Pedro', 'Rafa', 'Thay', 'Vini', 'Yuri', 'Carol', 'Davi', 'Fê', 'Gui', 'Isa', 'Kel', 'Lívia', 'Matheus', 'Paty', 'Renan', 'Sabrina', 'Téo', 'Jéssica', 'Bruno', 'Camila', 'Diego', 'Luana', 'Murilo'];
const LN = ['Silva', 'Souza', 'Costa', 'Rocha', 'Lima', 'Alves', 'Prado', 'Moura', 'Freitas', 'Nunes', 'Barros', 'Teixeira', 'Campos', 'Duarte', 'Melo', 'Reis', 'Batista', 'Cardoso', 'Ramos', 'Pires'];
const CITY = ['São Paulo/SP', 'Rio de Janeiro/RJ', 'Belo Horizonte/MG', 'Salvador/BA', 'Recife/PE', 'Fortaleza/CE', 'Curitiba/PR', 'Porto Alegre/RS', 'Goiânia/GO', 'Manaus/AM', 'Belém/PA', 'Florianópolis/SC', 'Campinas/SP', 'Natal/RN', 'Uberlândia/MG', 'Cuiabá/MT'];

export const D: [number, number][] = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
export const RY = Math.sqrt(3) / 2;

export const H = (a: number, b: number, c: number) => {
  let x = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};
export const pick = <T,>(a: T[], v: number): T => a[Math.floor(v * a.length)];
export const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + ' mi' : n >= 1e3 ? Math.round(n / 1e3) + ' mil' : String(n));

/* Extra size multiplier for a bubble based on its real reach (followers/
   subscribers), on top of the position-based lens sizing. Square-root scale
   (bubble area roughly proportional to reach, the usual convention for
   data-viz bubbles) so e.g. 500k vs 7mi reads as a clearly different size —
   a plain log scale compresses exactly that kind of mid-range difference
   into almost nothing. REACH_CEIL is a cap, not the dataset's actual max:
   a single outlier (Anitta at 62mi) would otherwise swallow the whole range
   and flatten everyone else's differences again.
   REACH_SCALE_MIN/MAX/FLOOR/CEIL are the tunable parameters. */
const REACH_SCALE_MIN = 0.5;
const REACH_SCALE_MAX = 1.8;
const REACH_FLOOR = 1_000; // at or below this reach, use the minimum size
const REACH_CEIL = 15_000_000; // at or above this reach, use the maximum size
export const reachScale = (total: number) => {
  const floorSqrt = Math.sqrt(REACH_FLOOR);
  const ceilSqrt = Math.sqrt(REACH_CEIL);
  const t = Math.min(1, Math.max(0, (Math.sqrt(Math.max(0, total)) - floorSqrt) / (ceilSqrt - floorSqrt)));
  return REACH_SCALE_MIN + t * (REACH_SCALE_MAX - REACH_SCALE_MIN);
};

/* Final gap between neighboring bubbles: shrinks every bubble's radius by a
   fixed proportion, after reachScale, so even two max-size neighbors
   (REACH_SCALE_MAX each) never touch — they just end up as big as they can
   get without crowding each other. Tune this single number to open/close
   the gap. */
export const BUBBLE_FILL = 0.58;
const ESC_MAP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* hexagonal spiral: index 0 at the center, then ring by ring */
const rings = new Map<number, { list: [number, number][]; map: Map<string, number> }>();
function ring(k: number) {
  let R = rings.get(k);
  if (R) return R;
  const list: [number, number][] = [];
  const map = new Map<string, number>();
  let q = -k, r = k;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < k; j++) {
      map.set(q + ',' + r, list.length);
      list.push([q, r]);
      q += D[i][0];
      r += D[i][1];
    }
  }
  R = { list, map };
  rings.set(k, R);
  return R;
}
export function spiral(i: number): [number, number] {
  if (!i) return [0, 0];
  let k = 1;
  while (1 + 3 * k * (k + 1) <= i) k++;
  return ring(k).list[i - (1 + 3 * k * (k - 1))];
}
export function indexOf(q: number, r: number): number {
  const k = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
  return k ? 1 + 3 * k * (k - 1) + (ring(k).map.get(q + ',' + r) ?? 0) : 0;
}
export const wpos = (q: number, r: number): [number, number] => [q + r / 2, r * RY];

/* Real influencers (from the database) override the procedurally generated
   ones at low indices (the biggest/center positions) within their sub-niche;
   indices beyond the real count keep falling back to the generated filler,
   preserving the "endless bubbles" effect. */
export interface RealInfluencerInput {
  nicheSlug: string;
  subNicheSlug: string;
  name: string;
  handle: string;
  city: string | null;
  why: string | null;
  tier: string;
  totalReach: number;
  networks: { platform: string; followers: number }[];
  imageUrl: string | null;
  imageCredit: string | null;
  imageSourceUrl: string | null;
}

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

let realByCell = new Map<string, RealInfluencerInput[]>();

export function setRealInfluencers(list: RealInfluencerInput[]) {
  const next = new Map<string, RealInfluencerInput[]>();
  for (const item of list) {
    const ni = NI.findIndex((N) => slugify(N.n) === item.nicheSlug);
    if (ni < 0) continue;
    const si = NI[ni].s.findIndex((S) => slugify(S[0]) === item.subNicheSlug);
    if (si < 0) continue;
    const key = ni + '.' + si;
    const arr = next.get(key) ?? [];
    arr.push(item);
    next.set(key, arr);
  }
  for (const arr of next.values()) arr.sort((a, b) => b.totalReach - a.totalReach);
  realByCell = next;
  infs.clear();
}

/* Every real influencer across every sub-niche, flattened. Used for
   rankings that span the whole catalog (e.g. "Em alta" > Top 10 agora)
   instead of a single bolha. */
export function allRealInfluencers(): Influencer[] {
  const list: Influencer[] = [];
  NI.forEach((N, ni) => N.s.forEach((_, si) => list.push(...realInfluencersInCell(ni, si))));
  return list;
}

/* The real influencers for a given sub-niche, already sorted by reach
   (biggest first). Used to render only real people on the map, instead of
   scanning the endless procedurally generated grid. */
export function realInfluencersInCell(ni: number, si: number): Influencer[] {
  const count = realByCell.get(ni + '.' + si)?.length ?? 0;
  const list: Influencer[] = [];
  for (let i = 0; i < count; i++) list.push(inf(ni, si, i));
  return list;
}

/* Real news (collected from Google News + confirmed by 2+ sources, see
   scripts/collect-news.ts) references influencers by handle rather than by
   their position in the bubble spiral, since that position isn't known
   until setRealInfluencers() has run. Call resolveRealNews() after that. */
export interface RealNewsInput {
  nicheSlug: string;
  subNicheSlug: string;
  type: string;
  title: string;
  body: string;
  minutesAgo: number;
  sources: string[];
  influencerHandles: string[];
}

export function resolveRealNews(list: RealNewsInput[]): NewsItem[] {
  const result: NewsItem[] = [];
  for (const item of list) {
    const ni = NI.findIndex((N) => slugify(N.n) === item.nicheSlug);
    if (ni < 0) continue;
    const si = NI[ni].s.findIndex((S) => slugify(S[0]) === item.subNicheSlug);
    if (si < 0) continue;
    const cell = realInfluencersInCell(ni, si);
    const who = item.influencerHandles
      .map((h) => cell.findIndex((c) => c.handle === '@' + h))
      .filter((i) => i >= 0);
    if (!who.length) continue;
    result.push({ ni, si, ty: item.type, m: item.minutesAgo, title: item.title, body: item.body, src: item.sources, who });
  }
  return result;
}

/* Real polls ("Palpites"), curated manually in the database (see
   CLAUDE.md) — resolved to ni/si the same way real news is. */
export interface RealPollInput {
  id: string;
  nicheSlug: string;
  subNicheSlug: string;
  question: string;
  closesAt: string;
  options: { id: string; label: string; votes: number }[];
}

export interface ResolvedPoll {
  id: string;
  ni: number;
  si: number;
  question: string;
  closesAt: string;
  options: { id: string; label: string; votes: number }[];
}

export function resolveRealPolls(list: RealPollInput[]): ResolvedPoll[] {
  const result: ResolvedPoll[] = [];
  for (const item of list) {
    const ni = NI.findIndex((N) => slugify(N.n) === item.nicheSlug);
    if (ni < 0) continue;
    const si = NI[ni].s.findIndex((S) => slugify(S[0]) === item.subNicheSlug);
    if (si < 0) continue;
    result.push({ id: item.id, ni, si, question: item.question, closesAt: item.closesAt, options: item.options });
  }
  return result;
}

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
};

/* influencers: the biggest at the center, shrinking outward, endless */
const infs = new Map<string, Influencer>();
export function inf(ni: number, si: number, i: number): Influencer {
  const k = ni + '.' + si + '.' + i;
  const c0 = infs.get(k);
  if (c0) return c0;
  const N = NI[ni], S = N.s[si];
  const [q, r] = spiral(i);
  const [x, y] = wpos(q, r);

  const real = realByCell.get(ni + '.' + si)?.[i];
  if (real) {
    const nets = real.networks.map((n) => ({ p: n.platform, v: n.followers }));
    const c: Influencer = {
      ni, si, i, q, r, x, y, N, S,
      name: real.name,
      ini: initials(real.name),
      handle: '@' + real.handle,
      city: real.city ?? '',
      why: real.why ?? '',
      nets, total: real.totalReach,
      tier: real.tier,
      eng: '—',
      isReal: true,
      imageUrl: real.imageUrl,
      imageCredit: real.imageCredit,
      imageSourceUrl: real.imageSourceUrl,
    };
    infs.set(k, c);
    return c;
  }

  const R = (n: number) => H(ni * 131 + si * 17 + 7, i, n + 10);
  const lg = 7.5 - 1.55 * Math.log10(1 + i / 3) + (R(1) - 0.5) * 0.35;
  const main = Math.max(1500, Math.round(10 ** lg));
  const nets = N.p.map((p, j) => ({ p, v: j ? Math.round(main * (j === 1 ? 0.15 + 0.45 * R(5) : 0.04 + 0.25 * R(6))) : main }));
  const total = nets.reduce((a, b) => a + b.v, 0);
  const first = pick(FN, R(2)), last = pick(LN, R(3));
  const c: Influencer = {
    ni, si, i, q, r, x, y, N, S,
    name: first + ' ' + last,
    ini: (first[0] + last[0]).toUpperCase(),
    handle: '@' + strip(first + (R(4) < 0.5 ? '.' : '') + last + (R(7) < 0.3 ? Math.floor(R(8) * 99) : '')),
    city: pick(CITY, R(9)),
    why: pick(S[1], R(11)),
    nets, total,
    tier: total >= 5e6 ? 'Mega' : total >= 1e6 ? 'Macro' : total >= 1e5 ? 'Médio' : 'Micro',
    eng: (1.4 + Math.min(6, Math.log10(1 + i)) * 1.1 + R(12) * 2).toFixed(1).replace('.', ','),
    isReal: false,
    imageUrl: null,
    imageCredit: null,
    imageSourceUrl: null,
  };
  infs.set(k, c);
  return c;
}

export const infsCount = () => infs.size;
