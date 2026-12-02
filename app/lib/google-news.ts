const ENTITY_MAP: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  apos: "'",
};

function decodeEntities(s: string): string {
  return s.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, e) => ENTITY_MAP[e]);
}

function extractTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  if (!m) return "";
  return decodeEntities(m[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim());
}

export interface NewsArticle {
  title: string;
  link: string;
  source: string;
  pubDate: string;
}

/**
 * Google News publishes each headline as "Headline - Source Name"; the
 * explicit <source> tag is the reliable way to split them back apart
 * without guessing where the title ends and the source name begins.
 */
function splitTitleAndSource(rawTitle: string, sourceTag: string): { title: string; source: string } {
  if (sourceTag) {
    const suffix = ` - ${sourceTag}`;
    const title = rawTitle.endsWith(suffix) ? rawTitle.slice(0, -suffix.length) : rawTitle;
    return { title, source: sourceTag };
  }
  const i = rawTitle.lastIndexOf(" - ");
  if (i < 0) return { title: rawTitle, source: "" };
  return { title: rawTitle.slice(0, i), source: rawTitle.slice(i + 3) };
}

/** Fetches Google News results for a query (no API key needed). */
export async function searchGoogleNews(query: string, maxResults = 10): Promise<NewsArticle[]> {
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", `"${query}"`);
  url.searchParams.set("hl", "pt-BR");
  url.searchParams.set("gl", "BR");
  url.searchParams.set("ceid", "BR:pt-419");

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; BolhaBR/1.0)" },
  });
  if (!res.ok) throw new Error(`Google News request failed (${res.status})`);
  const xml = await res.text();

  const items: NewsArticle[] = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(xml)) && items.length < maxResults) {
    const block = m[1];
    const rawTitle = extractTag(block, "title");
    const link = extractTag(block, "link");
    const pubDate = extractTag(block, "pubDate");
    const sourceTag = extractTag(block, "source");
    const { title, source } = splitTitleAndSource(rawTitle, sourceTag);
    if (title && link) items.push({ title, link, source, pubDate });
  }
  return items;
}
