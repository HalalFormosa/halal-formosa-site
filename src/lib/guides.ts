export type GuideGroup = "area" | "dish" | "know" | "news";

// First match wins. Anything that is not clearly a guide counts as news, so a new
// announcement never ends up among the restaurant guides.
const RULES: [GuideGroup, RegExp][] = [
  ["dish", /\b(noodles?|hotpot|hot pot|dish|ramen|dumplings?|bubble tea)\b/i],
  ["area", /\b(restaurants?|near|where to eat|halal food|dining)\b/i],
  ["know", /\b(guide|insights?|trends|how to|supply chain|advertisements?)\b/i],
];

export const guideGroup = (title: string): GuideGroup =>
  RULES.find(([, pattern]) => pattern.test(title))?.[0] ?? "news";

/** A smaller copy of a header picture, where its host can make one. Otherwise the original. */
export const sizedImage = (url: string, width: number): string => {
  if (url.includes(".supabase.co/storage/v1/object/public/")) {
    // Without resize=contain Supabase keeps the full height and crops the sides.
    return `${url.replace("/object/public/", "/render/image/public/").split("?")[0]}?width=${width}&quality=70&resize=contain`;
  }
  return url;
};

export type PlaceName = { id: number; name: string };

const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/^\s*\d+\.\s+/, "") // "4. Safranbolu ..." in a top-ten list
    .match(/[\p{Script=Han}]+|[\p{L}\p{N}]+/gu) ?? [];

const isHan = (token: string) => /\p{Script=Han}/u.test(token);
const keyOf = (list: string[]) => [...list].sort().join(" ");

/**
 * Finds the app listing for a place named in an article. A wrong link is worse than
 * none, so a name must match one listing only: either every word, or every word in
 * Latin letters when both sides, or neither, say which branch (店) they mean.
 */
export const createPlaceMatcher = (places: PlaceName[]) => {
  const full = new Map<string, PlaceName[]>();
  const latin = new Map<string, PlaceName[]>();
  const add = (map: Map<string, PlaceName[]>, key: string, place: PlaceName) => {
    if (key) map.set(key, [...(map.get(key) ?? []), place]);
  };
  for (const place of places) {
    const words = tokens(place.name);
    add(full, keyOf(words), place);
    add(latin, keyOf(words.filter((w) => !isHan(w))), place);
  }

  return (name: string): number | null => {
    const words = tokens(name);
    const latinWords = words.filter((w) => !isHan(w));
    if (latinWords.length < 2) return null;

    const exact = full.get(keyOf(words));
    if (exact) return exact.length === 1 ? exact[0]!.id : null;

    const close = latin.get(keyOf(latinWords));
    if (close?.length !== 1) return null;
    const listing = close[0]!;
    const namesBranch = name.includes("店") || /\b(branch|store)\b/i.test(name);
    return namesBranch === listing.name.includes("店") ? listing.id : null;
  };
};
