const WIKI_API = "https://pt.wikipedia.org/w/api.php";
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "BolhaBR/1.0 (https://bolha.br; contato: jhenrick41@gmail.com)";

/** Short descriptions that suggest the Wikipedia article is actually about a
 * content creator / public figure, as opposed to an unrelated homonym
 * (a town, a plant, a 19th-century politician, ...). Loose on purpose: real
 * articles about influencers vary a lot in phrasing. */
const PERSON_HINTS = [
  "youtuber",
  "influenciador",
  "influencer",
  "digital influencer",
  "ator",
  "atriz",
  "cantor",
  "cantora",
  "humorista",
  "comediante",
  "apresentador",
  "apresentadora",
  "modelo",
  "blogueiro",
  "blogueira",
  "podcaster",
  "streamer",
  "jogador",
  "jogadora",
  "criador de conteúdo",
  "criadora de conteúdo",
  "vlogger",
  "brasileiro",
  "brasileira",
];

/** Known free-license short names from Wikimedia Commons extmetadata. */
const FREE_LICENSE_RE = /^(cc[-\s]?by([-\s]?sa)?([-\s]?\d(\.\d)?)?|cc0|public domain|pd)\b/i;

interface WikiSummary {
  type: string;
  title: string;
  description?: string;
  extract?: string;
  thumbnail?: { source: string; width: number; height: number };
  originalimage?: { source: string; width: number; height: number };
  content_urls?: { desktop?: { page?: string } };
}

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function wikiFetch(url: string): Promise<Response> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
  if (!res.ok) throw new Error(`Wikipedia request failed (${res.status}): ${url}`);
  return res;
}

async function searchCandidateTitles(name: string): Promise<string[]> {
  const url = new URL(WIKI_API);
  url.searchParams.set("action", "opensearch");
  url.searchParams.set("search", name);
  url.searchParams.set("limit", "3");
  url.searchParams.set("namespace", "0");
  url.searchParams.set("format", "json");
  const res = await wikiFetch(url.toString());
  const data = (await res.json()) as [string, string[]];
  return data[1] ?? [];
}

async function getSummary(title: string): Promise<WikiSummary | null> {
  const url = `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
  if (!res.ok) return null;
  return (await res.json()) as WikiSummary;
}

function titleMatchesName(title: string, name: string): boolean {
  const t = normalize(title.replace(/\s*\([^)]*\)\s*$/, ""));
  const n = normalize(name);
  if (!t || !n) return false;
  if (t === n) return true;
  /* A single-word (or nickname-style) influencer name is too common to risk
   * matching it as a prefix of some unrelated person's full name (e.g. the
   * first name "Adauto" is not evidence the person is "Adauto Bezerra") —
   * require an exact match in that case. Multi-word names may still match
   * as a prefix/suffix of a slightly longer title (a middle or last name the
   * Wikipedia title spells out that our own data doesn't carry). */
  if (n.split(" ").length < 2) return false;
  return t.startsWith(n + " ") || n.startsWith(t + " ");
}

function looksLikePerson(summary: WikiSummary): boolean {
  const haystack = normalize(`${summary.description ?? ""} ${summary.extract ?? ""}`);
  return PERSON_HINTS.some((hint) => haystack.includes(normalize(hint)));
}

/** Extracts a Commons/Wikipedia "File:Name.ext" title from an image URL
 * (works for both direct and /thumb/.../NNNpx-Name.ext URLs). */
function fileTitleFromImageUrl(url: string): string | null {
  const path = url.split("?")[0];
  const m = path.match(/\/([^/]+?\.(?:jpg|jpeg|png|gif|svg|webp))(?:\/[^/]+)?$/i);
  if (!m) return null;
  return `File:${decodeURIComponent(m[1])}`;
}

interface LicenseInfo {
  licenseShortName: string;
  artist: string;
}

async function getLicenseInfo(fileTitle: string): Promise<LicenseInfo | null> {
  const query = (base: string) => {
    const url = new URL(base);
    url.searchParams.set("action", "query");
    url.searchParams.set("titles", fileTitle);
    url.searchParams.set("prop", "imageinfo");
    url.searchParams.set("iiprop", "extmetadata");
    url.searchParams.set("format", "json");
    return url.toString();
  };

  for (const base of [COMMONS_API, WIKI_API]) {
    try {
      const res = await wikiFetch(query(base));
      const data = await res.json();
      const pages = data?.query?.pages ?? {};
      const page = Object.values(pages)[0] as
        | { imageinfo?: { extmetadata?: Record<string, { value?: string }> }[] }
        | undefined;
      const meta = page?.imageinfo?.[0]?.extmetadata;
      if (!meta) continue;
      const licenseShortName = meta.LicenseShortName?.value ?? "";
      const artist = (meta.Artist?.value ?? "").replace(/<[^>]*>/g, "").trim();
      if (licenseShortName) return { licenseShortName, artist };
    } catch {
      // try the next API base
    }
  }
  return null;
}

export interface WikipediaPhoto {
  imageUrl: string;
  imageCredit: string;
  imageSourceUrl: string;
}

/**
 * Looks up a free-licensed lead photo for a real person on the Portuguese
 * Wikipedia. Deliberately conservative: returns null (no photo) whenever the
 * match or the license can't be confirmed, rather than risk attaching the
 * wrong photo to the wrong person.
 */
export async function findFreeLicensedPhoto(name: string): Promise<WikipediaPhoto | null> {
  const candidates = await searchCandidateTitles(name);
  for (const title of candidates) {
    if (!titleMatchesName(title, name)) continue;
    const summary = await getSummary(title);
    if (!summary || summary.type !== "standard") continue;
    /* The opensearch title may be a redirect (e.g. a show/brand name that
     * redirects to an unrelated article) — re-check the resolved title the
     * summary actually came back with, not just the one we searched for. */
    if (!titleMatchesName(summary.title, name)) continue;
    if (!looksLikePerson(summary)) continue;
    const image = summary.originalimage ?? summary.thumbnail;
    if (!image) continue;
    const fileTitle = fileTitleFromImageUrl(image.source);
    if (!fileTitle) continue;
    const license = await getLicenseInfo(fileTitle);
    if (!license || !FREE_LICENSE_RE.test(license.licenseShortName.trim())) continue;
    const credit = license.artist
      ? `${license.artist} — Wikimedia Commons, ${license.licenseShortName}`
      : `Wikimedia Commons, ${license.licenseShortName}`;
    return {
      imageUrl: summary.thumbnail?.source ?? image.source,
      imageCredit: credit,
      imageSourceUrl: summary.content_urls?.desktop?.page ?? `https://pt.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    };
  }
  return null;
}
