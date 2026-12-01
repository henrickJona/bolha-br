const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

export interface YoutubeChannelStats {
  channelId: string;
  title: string;
  description: string;
  customUrl: string | null;
  subscriberCount: number;
}

function requireApiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY is not set");
  return key;
}

/** Searches for Brazilian channels matching a query. Costs 100 quota units per call. */
export async function searchChannels(query: string, maxResults = 15): Promise<string[]> {
  const url = new URL(`${YOUTUBE_API_BASE}/search`);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "channel");
  url.searchParams.set("q", query);
  url.searchParams.set("regionCode", "BR");
  url.searchParams.set("relevanceLanguage", "pt");
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("key", requireApiKey());

  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube search failed (${res.status}): ${await res.text()}`);
  const data = await res.json();
  const ids: string[] = (data.items ?? [])
    .map((item: { id?: { channelId?: string } }) => item.id?.channelId)
    .filter((id: string | undefined): id is string => Boolean(id));
  return [...new Set(ids)];
}

/** Fetches subscriber counts for up to 50 channel IDs per call. Costs ~1 quota unit per call. */
export async function getChannelStats(channelIds: string[]): Promise<YoutubeChannelStats[]> {
  if (!channelIds.length) return [];
  const url = new URL(`${YOUTUBE_API_BASE}/channels`);
  url.searchParams.set("part", "snippet,statistics");
  url.searchParams.set("id", channelIds.slice(0, 50).join(","));
  url.searchParams.set("key", requireApiKey());

  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube channels failed (${res.status}): ${await res.text()}`);
  const data = await res.json();
  return (data.items ?? []).map(
    (item: {
      id: string;
      snippet?: { title?: string; description?: string; customUrl?: string };
      statistics?: { subscriberCount?: string; hiddenSubscriberCount?: boolean };
    }) => ({
      channelId: item.id,
      title: item.snippet?.title ?? "",
      description: item.snippet?.description ?? "",
      customUrl: item.snippet?.customUrl ?? null,
      subscriberCount: item.statistics?.hiddenSubscriberCount ? 0 : Number(item.statistics?.subscriberCount ?? 0),
    })
  );
}
