// Prices and plan contents, used by the homepage and /pricing.
// Labels and explanations are in the locale files under pricing and pricingPage.

export type Period = "week" | "month" | "year";

export const PRO_PRICES: Record<Period, string> = {
  week: "NT$39",
  month: "NT$99",
  year: "NT$699",
};

/** true or false is a tick or a dash, a number is shown as it is, and a string is a key in pricingPage.cells or an amount in NT$. */
export type PlanCell = boolean | number | string;

export type PlanRow = { key: string; cells: PlanCell[] };

/** Cells in the order Free, Pro. */
export const CUSTOMER_ROWS: PlanRow[] = [
  { key: "map", cells: [true, true] },
  { key: "scans", cells: ["fiveADay", "unlimited"] },
  { key: "saved", cells: ["upToFive", "unlimited"] },
  { key: "phrases", cells: ["fivePhrases", "fullList"] },
  { key: "ai", cells: [false, true] },
  { key: "encyclopedia", cells: [false, true] },
  { key: "history", cells: [false, true] },
  { key: "feed", cells: [false, true] },
  { key: "ads", cells: [false, true] },
  { key: "support", cells: [false, true] },
];

/** A month. The keys match pricing.business.plans in the locale files. */
export const BUSINESS_PLANS = [
  { key: "bronze", price: "NT$490" },
  { key: "silver", price: "NT$990" },
  { key: "gold", price: "NT$1,490" },
] as const;

/** Cells in the order of BUSINESS_PLANS. */
export const BUSINESS_ROWS: PlanRow[] = [
  { key: "map", cells: [true, true, true] },
  { key: "photos", cells: [3, 8, 20] },
  { key: "menu", cells: [false, 30, 60] },
  { key: "promotions", cells: [1, 3, 10] },
  { key: "branches", cells: [2, 5, 10] },
  { key: "analytics", cells: [true, true, true] },
  { key: "audience", cells: [false, true, true] },
  { key: "funnel", cells: [false, false, true] },
  { key: "search", cells: [false, false, true] },
  { key: "reports", cells: [false, false, true] },
];

/** Planned for 2027, not on sale yet. The keys match pricingPage.planned.plans in the locale files. */
export const SELLER_PLANS = ["free", "home", "shop"] as const;

/** Cells in the order of SELLER_PLANS. */
export const SELLER_ROWS: PlanRow[] = [
  { key: "listings", cells: [10, 30, 100] },
  { key: "preorders", cells: [4, 10, "noLimit"] },
  { key: "items", cells: [50, 150, "noLimit"] },
  { key: "sales", cells: ["NT$5,000", "NT$20,000", "noLimit"] },
  { key: "open", cells: [1, 3, 10] },
];

/** What the business plans add for selling in 2027. Cells in the order of BUSINESS_PLANS. */
export const BUSINESS_SELLING_ROWS: PlanRow[] = [
  { key: "shop", cells: [true, true, true] },
  { key: "listings", cells: [100, 300, "thousand"] },
  { key: "monthly", cells: ["noLimit", "noLimit", "noLimit"] },
  { key: "open", cells: [10, 20, "noLimit"] },
  { key: "featured", cells: [false, "inCategory", "frontPage"] },
  { key: "salesReports", cells: [false, false, true] },
];

/** Everyone the plans are for, in the order shown on /pricing. The keys match pricingPage.models in the locale files. */
export const AUDIENCES = ["customer", "business", "community", "seller"] as const;

export type Audience = (typeof AUDIENCES)[number];

const isAudience = (value: unknown): value is Audience => AUDIENCES.includes(value as Audience);

/** Reads ?for= in the address. Events and larger vendors had their own view before, and links to those still work. */
export const audienceFrom = (value: unknown): Audience => {
  if (value === "event") return "community";
  if (value === "vendor") return "seller";
  return isAudience(value) ? value : "customer";
};

const APP = "https://app.halalformosa.com";

/** Free trial sign-ups in the web app. Their limits, in the locale files, come from the app's own database rules. */
export const TRIAL_LINKS = {
  community: `${APP}/communities/apply`,
  seller: `${APP}/merchant/register`,
} as const;
