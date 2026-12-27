// Groups approved places and puts them on the Taiwan outline taken from the logo.
// Pure functions only: the homepage map and the tests share them.

export const PLACE_GROUPS = ["eat", "stay", "pray", "spaces", "shop"] as const;
export type PlaceGroup = (typeof PLACE_GROUPS)[number] | "other";

export type PlaceRow = {
  lng: number | null;
  lat: number | null;
  type: string;
};

export type PlaceSummary = {
  total: number;
  counts: Record<PlaceGroup, number>;
  /** One SVG path per group; each place is a zero-length line with a round cap. */
  dots: Record<PlaceGroup, string>;
  /** Places counted but not on the drawing, such as those on Penghu or Kinmen. */
  undrawn: number;
};

export const MAP_VIEWBOX = { x: 118, y: 20, width: 262, height: 460 };

// The outline spans longitude 120.03 to 122.007 and latitude 21.897 to 25.299.
const LNG_WEST = 120.03;
const LNG_SPAN = 1.977;
const LAT_NORTH = 25.299;
const LAT_SPAN = 3.402;

const GROUP_RULES: Array<[RegExp, PlaceGroup]> = [
  [/restaurant|stall|kitchen|bakery/i, "eat"],
  [/mosque|prayer/i, "pray"],
  [/accomm?odation/i, "stay"],
  [/butcher|souvenir/i, "shop"],
  [/environment/i, "spaces"],
];

export const placeGroup = (typeName: string): PlaceGroup =>
  GROUP_RULES.find(([pattern]) => pattern.test(typeName))?.[1] ?? "other";

export const projectPlace = (
  lng: number | null | undefined,
  lat: number | null | undefined
): { x: number; y: number } | null => {
  if (typeof lng !== "number" || typeof lat !== "number") return null;

  const x = 135 + ((lng - LNG_WEST) / LNG_SPAN) * 227;
  const y = 33 + ((LAT_NORTH - lat) / LAT_SPAN) * 433;

  // Written so that NaN fails too.
  const inside = x > 125 && x < 372 && y > 25 && y < 472;
  return inside ? { x, y } : null;
};

const perGroup = <T>(value: T): Record<PlaceGroup, T> => ({
  eat: value,
  stay: value,
  pray: value,
  spaces: value,
  shop: value,
  other: value,
});

export const summarisePlaces = (rows: PlaceRow[]): PlaceSummary => {
  const counts = perGroup(0);
  const dots = perGroup("");
  let undrawn = 0;

  for (const row of rows) {
    const group = placeGroup(row.type);
    counts[group] += 1;

    const point = projectPlace(row.lng, row.lat);
    if (point) dots[group] += `M${point.x.toFixed(1)} ${point.y.toFixed(1)}h0`;
    else undrawn += 1;
  }

  return { total: rows.length, counts, dots, undrawn };
};
