import { supabase } from "@/lib/supabase";
import type { PlaceName } from "@/lib/guides";
import type { PlaceRow } from "@/lib/placeMap";
import { pickReels, type Reel, type ReelRow } from "@/lib/reels";
import type { VerdictTotals } from "@/lib/verdicts";

const PAGE_SIZE = 1000; // Supabase returns at most this many rows per request.

const countByStatus = async (status: string): Promise<number> => {
  const { count, error } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("approved", true)
    .eq("status", status);

  if (error || count === null) throw error ?? new Error(`No count for ${status}`);
  return count;
};

export const fetchVerdictTotals = async (): Promise<VerdictTotals> => {
  const [halal, muslimFriendly, syubhah, haram] = await Promise.all([
    countByStatus("Halal"),
    countByStatus("Muslim-friendly"),
    countByStatus("Syubhah"),
    countByStatus("Haram"),
  ]);
  return { halal, muslimFriendly, syubhah, haram };
};

type LocationRow = {
  lng: number | null;
  lat: number | null;
  // Supabase types a joined row as a list, but returns one object here.
  location_types: { name: string | null } | { name: string | null }[] | null;
};

const toPlaceRow = (row: LocationRow): PlaceRow => {
  const type = Array.isArray(row.location_types) ? row.location_types[0] : row.location_types;
  return { lng: row.lng, lat: row.lat, type: type?.name ?? "" };
};

export const fetchPlaceRows = async (): Promise<PlaceRow[]> => {
  const rows: PlaceRow[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("locations")
      .select("lng, lat, location_types(name)")
      .eq("approved", true)
      .order("id")
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw error;
    rows.push(...(data as LocationRow[]).map(toPlaceRow));
    if (data.length < PAGE_SIZE) return rows;
  }
};

export type GuideLink = {
  slug: string;
  title: string;
  header_image: string | null;
};

const GUIDE_COLUMNS = "slug, title, header_image";

export type ArticleRow = GuideLink & { id: string; created_at: string };

/** Every article, newest first, without the text: the bodies together are about 300 KB. */
export const fetchArticleList = async (): Promise<ArticleRow[]> => {
  const { data, error } = await supabase
    .from("news")
    .select(`id, created_at, ${GUIDE_COLUMNS}`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  // A few old articles have no slug; their page also answers to the id.
  return (data as ArticleRow[]).map((row) => ({ ...row, slug: row.slug || row.id }));
};

export const fetchPlaceNames = async (): Promise<PlaceName[]> => {
  const rows: PlaceName[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("locations")
      .select("id, name")
      .eq("approved", true)
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data as PlaceName[]));
    if (data.length < PAGE_SIZE) return rows;
  }
};

/** The chosen guides in the order given, topped up with the newest articles if one is missing. */
export const fetchGuides = async (slugs: string[]): Promise<GuideLink[]> => {
  const chosen = await supabase.from("news").select(GUIDE_COLUMNS).in("slug", slugs);
  if (chosen.error) throw chosen.error;

  const found = chosen.data as GuideLink[];
  const guides = slugs.flatMap((slug) => found.find((g) => g.slug === slug) ?? []);
  if (guides.length === slugs.length) return guides;

  const newest = await supabase
    .from("news")
    .select(GUIDE_COLUMNS)
    .not("slug", "is", null)
    .order("created_at", { ascending: false })
    .limit(slugs.length * 2);
  if (newest.error) throw newest.error;

  const extra = (newest.data as GuideLink[]).filter((n) => !guides.some((g) => g.slug === n.slug));
  return [...guides, ...extra].slice(0, slugs.length);
};

/** The newest Instagram reels, copied into the database by the app. */
export const fetchReels = async (count: number): Promise<Reel[]> => {
  const { data, error } = await supabase
    .from("instagram_posts")
    .select("caption, permalink, thumbnail_url, video_url")
    .eq("media_type", "VIDEO")
    .order("timestamp", { ascending: false })
    .limit(count * 3);
  if (error) throw error;
  return pickReels(data as ReelRow[], count);
};
