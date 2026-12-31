import { videos, type Video } from "@/data/site";

const CHANNEL = "UC2YtqKkCD-vgkRyfUgi5qnw";
const COUNT = 5;
/** How often the live page looks for a new video, in seconds. */
const EVERY = 7 * 24 * 60 * 60;

const plain = (s: string) =>
  s.replace(/&(lt|gt|quot|apos|#39);/g, (_, k: string) => ({ lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" })[k]!).replace(/&amp;/g, "&");

/** The sharp thumbnail where YouTube made one, or the one it always makes. */
async function thumb(id: string) {
  const sharp = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  const has = await fetch(sharp, { method: "HEAD", next: { revalidate: EVERY } }).then((r) => r.ok, () => false);
  return has ? sharp : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

async function feed(): Promise<Video[]> {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`, { next: { revalidate: EVERY } });
  if (!res.ok) throw new Error(`YouTube's feed answered ${res.status}`);
  const found = (await res.text()).split("<entry>").slice(1).flatMap((e) => {
    const id = /<yt:videoId>([\w-]+)</.exec(e)?.[1];
    const title = /<title>([^<]+)</.exec(e)?.[1];
    const date = /<published>([^<]+)</.exec(e)?.[1];
    return id && title && date ? [{ id, title: plain(title), date }] : [];
  });
  if (!found.length) throw new Error("YouTube's feed had no videos in it");
  return found.slice(0, COUNT);
}

/** The newest videos, straight from the channel. */
export async function latest() {
  const list = await feed().catch((e) => {
    // Once live, an error makes Next.js keep the last good page. A build has none, so it uses the list in data/site.ts.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    return videos;
  });
  return Promise.all(
    list.map(async (v) => ({
      ...v,
      thumb: await thumb(v.id),
      when: new Date(v.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }),
    })),
  );
}
export type Channel = Awaited<ReturnType<typeof latest>>[number];
