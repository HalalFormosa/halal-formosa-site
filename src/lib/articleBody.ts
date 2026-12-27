import type { PlaceName } from "@/lib/guides";
import { createPlaceMatcher } from "@/lib/guides";

const SITE_URL = "https://halalformosa.com";
const APP_PLACE_URL = "https://app.halalformosa.com/place/";

export type TocItem = { id: string; text: string };

const textOf = (el: Element) => el.textContent?.replace(/\s+/g, " ").trim() ?? "";

// Some article bodies in the news table contain links that were pasted without
// a scheme ("bit.ly/...", which the browser reads as a path under /news/) or
// left as an unfilled template value ("cta_target_url"). Repair them when
// rendering so crawlers and readers never follow a broken URL.
const repairLinks = (html: string) =>
  html
    .replace(/href="cta_target_url"/gi, `href="${SITE_URL}"`)
    .replace(/href="((?:www\.)?(?:bit\.ly|tinyurl\.com)\/[^"]*)"/gi, 'href="https://$1"');

/** Repairs the stored text and lists its headings for the "On this page" links. */
export const prepareArticle = (stored: string): { html: string; toc: TocItem[] } => {
  const { body } = new DOMParser().parseFromString(repairLinks(stored), "text/html");

  // Older articles carry their own contents list, which the page now provides.
  body.querySelectorAll("nav.table-of-contents, div.key-takeaways:empty").forEach((el) => el.remove());
  body.querySelectorAll("img").forEach((img) => img.setAttribute("loading", "lazy"));

  const toc = [...body.querySelectorAll("h2")].flatMap((heading, index) => {
    const text = textOf(heading);
    if (!text) return [];
    heading.id ||= `section-${index + 1}`;
    return [{ id: heading.id, text }];
  });

  return { html: body.innerHTML, toc: toc.length >= 3 ? toc : [] };
};

// Place names are written in bold inside the text, or as a small heading.
const NAMES = "li strong, p strong, h3";

export const mentionsPlaces = (html: string) => /<(strong|h3)\b/i.test(html);

/** Adds a link to the app's page after each place the article describes, once per place. */
export const addPlaceLinks = (html: string, places: PlaceName[], label: string): string => {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  const match = createPlaceMatcher(places);
  const seen = new Set<number>();

  for (const el of body.querySelectorAll(NAMES)) {
    const name = textOf(el).replace(/[:：]$/, "");
    const id = match(name);
    if (id === null || seen.has(id)) continue;
    seen.add(id);

    const link = body.ownerDocument.createElement("a");
    link.className = "place-link";
    link.href = APP_PLACE_URL + id;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = label;
    link.setAttribute("aria-label", `${label}: ${name}`);

    const line = body.ownerDocument.createElement(el.tagName === "H3" ? "p" : "span");
    line.className = "place-line";
    line.append(link);
    if (el.tagName === "H3") el.after(line);
    else el.closest("li, p")!.append(line);
  }
  return body.innerHTML;
};
