export type ReelRow = {
  caption: string | null;
  permalink: string | null;
  thumbnail_url: string | null;
  video_url: string | null;
};

export type Reel = { title: string; link: string; picture: string; video: string | null };

const isHttps = (url: string | null): url is string => !!url && url.startsWith("https://");

/** The first line of the caption that has words in it, without emoji or hashtags. */
export const reelTitle = (caption: string | null): string => {
  for (const line of (caption ?? "").split(/\r?\n/)) {
    const text = line
      .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u200d\ufe0f]/gu, "")
      .replace(/#[\p{L}\p{N}_]+/gu, "")
      .replace(/\s+/g, " ")
      .trim();
    if (/[\p{L}\p{N}]{2}/u.test(text)) return text;
  }
  return "";
};

/** Instagram's file addresses stop working after a few days; "oe" is that moment in hex seconds. */
const isFresh = (url: string, now: number): boolean => {
  const expires = new URL(url).searchParams.get("oe");
  return !expires || parseInt(expires, 16) * 1000 > now;
};

/**
 * The newest reels, in the order given. The same reel is sometimes posted twice;
 * it is shown once, using the copy whose video can be played here.
 * A reel without a working video keeps its link to Instagram.
 */
export const pickReels = (rows: ReelRow[], count: number, now = Date.now()): Reel[] => {
  const reels: Reel[] = [];
  for (const row of rows) {
    const title = reelTitle(row.caption);
    if (!title || !isHttps(row.permalink) || !isHttps(row.thumbnail_url)) continue;
    if (!isFresh(row.thumbnail_url, now)) continue;
    const video = isHttps(row.video_url) && isFresh(row.video_url, now) ? row.video_url : null;
    const reel = { title, link: row.permalink, picture: row.thumbnail_url, video };
    const twin = reels.find((other) => other.title.toLowerCase() === title.toLowerCase());
    if (!twin) reels.push(reel);
    else if (!twin.video && video) Object.assign(twin, reel);
  }
  return reels.slice(0, count);
};
