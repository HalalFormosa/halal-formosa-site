// Serves /news/:slug with the article's own title, description, image and
// structured data already in the HTML.
//
// The site is a client-rendered Vue app, so without this a crawler first sees
// the homepage tags and only finds the article's image after it has run the
// JavaScript and the Supabase request has finished. New articles can then sit
// in search results without a thumbnail for a long time. Here the same tags that
// src/pages/NewsArticle.vue sets in the browser are written into the HTML up
// front. The Vue app keeps working as before and simply updates the same tags.
//
// vercel.json rewrites /news/:slug to this function. If anything goes wrong the
// plain index.html is served, so a failure here never breaks an article.

const SITE_URL = "https://halalformosa.com";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const ROBOTS_INDEX =
  "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";

// Public values: the same URL and publishable key the browser bundle ships with.
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || "https://svmlwnzmheiishkdwafk.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_THrZl9hSdrGaw0Ihgar0YA_3aNIzuYS";

// These two mirror ARTICLE_SEO and NOINDEX_SLUGS in src/lib/articleSeo.ts.
// Keep them in step when that file changes.
const ARTICLE_SEO = {
  "taiwan-halal-food-the-ultimate-guide-to-muslim-friendly-living-in-2026": {
    title: "Taiwan Halal Food: Find, Check & Eat (2026 Guide)",
    description:
      "Find Taiwan halal food fast: certified restaurants by city, labels to check, 7-Eleven tips, useful Chinese phrases and prayer rooms. Plan your meals now.",
  },
  "halal-food-in-taipei-the-ultimate-2026-muslim-friendly-dining-guide": {
    title: "Halal Food in Taipei 2026: Where to Eat and What to Know",
    description:
      "Halal food in Taipei for Muslim travelers: dishes to try, how to check a restaurant's halal status, and where to find prayer rooms. A 2026 guide.",
  },
  "top-10-halal-friendly-restaurants-in-taipei": {
    title: "Top 10 Halal Restaurants in Taipei for Muslim Travelers",
    description:
      "Ten halal-friendly restaurants in Taipei, from Taiwanese classics to international food. Check each place's current halal status before you go.",
  },
  "premium-halal-dining-finding-the-best-halal-restaurant-in-taipei-across-taiwan": {
    title: "Best Halal Restaurants in Taipei: Beef Noodles to Fine Dining",
    description:
      "A guide to halal restaurants in Taipei and across Taiwan, from beef noodles to fine dining, with tips on halal certification and finding places near you.",
  },
  "authentic-halal-beef-noodle-in-taipei-your-2026-muslim-friendly-dining-guide": {
    title: "Halal Beef Noodles in Taipei 2026: Where to Eat",
    description:
      "Where to find halal beef noodles in Taipei, what to check in the broth and seasonings, and how to confirm a shop's certification before you order.",
  },
  "halal-restaurants-near-me-finding-trusted-dining-across-taiwan-in-2026": {
    title: "Halal Restaurants Near Me in Taiwan: How to Find Them (2026)",
    description:
      "Looking for halal restaurants near you in Taiwan? Learn how to check certification, use a halal map and verify a place in five steps.",
  },
};

const NOINDEX_SLUGS = new Set([
  "hundreds-protest-against-taiwans-ties-with-israel-amid-genocide-in-gaza",
  "indonesia-secures-us563000-potential-halal-deals-in-bangkok",
  "the-halal-dish-that-became-one-of-nycs-most-iconic-street-foods-",
]);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const escapeAttr = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const escapeText = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// "<" is escaped so article text can never close the script tag.
const jsonLd = (id, payload) =>
  `<script type="application/ld+json" id="${id}">${JSON.stringify(payload).replace(
    /</g,
    "\\u003c"
  )}</script>`;

// Cut at a word boundary so snippets do not end mid-word.
const trimTo = (text, max) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}...`;
};

const decodeEntities = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

const stripTags = (html) => html.replace(/<[^>]*>/g, " ");

// FAQPage data from the "Frequently Asked Questions" section of the body: an h2
// followed by h3 questions, each answered by the paragraphs and lists after it.
const extractFaq = (html) => {
  const tokens = [
    ...html.matchAll(/<(h2|h3|p|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi),
  ];
  const text = (m) =>
    decodeEntities(stripTags(m[2])).replace(/\s+/g, " ").trim();

  const start = tokens.findIndex(
    (m) =>
      m[1].toLowerCase() === "h2" &&
      /frequently asked questions|^faqs?$/i.test(text(m))
  );
  if (start === -1) return [];

  const items = [];
  let current = null;
  const flush = () => {
    if (current && current.a.length) items.push({ q: current.q, a: current.a.join(" ") });
    current = null;
  };

  for (const m of tokens.slice(start + 1)) {
    const tag = m[1].toLowerCase();
    if (tag === "h2") break;
    if (tag === "h3") {
      flush();
      current = { q: text(m), a: [] };
    } else if (current) {
      const t = text(m);
      if (t) current.a.push(t);
    }
  }
  flush();
  return items.filter((i) => i.q);
};

const removeMeta = (html, attr, key) =>
  html.replace(
    new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`, "gi"),
    ""
  );

export const renderArticleHtml = (baseHtml, a) => {
  const slug = a.slug;
  const override = ARTICLE_SEO[slug];
  const url = `${SITE_URL}/news/${slug}`;
  const title = override?.title ?? `${a.title} - Halal Formosa`;
  const plain = decodeEntities(stripTags(a.content ?? "")).replace(/\s+/g, " ").trim();
  const description = override?.description ?? trimTo(plain, 155);
  const image = a.header_image || DEFAULT_OG_IMAGE;
  const modified = a.updated_at || a.created_at;
  const robots = NOINDEX_SLUGS.has(slug) ? "noindex,follow" : ROBOTS_INDEX;
  const isAutoSeo = a.author_name === "AutoSEO";

  // Drop the homepage versions of every tag this function writes.
  let html = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, "");
  for (const key of ["description", "robots", "twitter:card", "twitter:title", "twitter:description", "twitter:url", "twitter:image"]) {
    html = removeMeta(html, "name", key);
  }
  for (const key of [
    "og:title", "og:description", "og:type", "og:url", "og:image",
    "og:image:width", "og:image:height", "og:image:alt", "og:site_name",
    "article:published_time", "article:modified_time", "article:author",
  ]) {
    html = removeMeta(html, "property", key);
  }
  html = html.replace(/<link\s+rel="canonical"[^>]*>/gi, "");
  html = html.replace(/<script[^>]*id="article-(?:faq-|breadcrumb-)?jsonld"[^>]*>[\s\S]*?<\/script>/gi, "");

  const tags = [
    `<title>${escapeText(title)}</title>`,
    `<link rel="canonical" href="${escapeAttr(url)}"/>`,
    `<meta name="description" content="${escapeAttr(description)}"/>`,
    `<meta name="robots" content="${robots}"/>`,
    `<meta property="og:title" content="${escapeAttr(title)}"/>`,
    `<meta property="og:description" content="${escapeAttr(description)}"/>`,
    `<meta property="og:type" content="article"/>`,
    `<meta property="og:url" content="${escapeAttr(url)}"/>`,
    `<meta property="og:image" content="${escapeAttr(image)}"/>`,
    `<meta property="og:image:alt" content="${escapeAttr(a.title)}"/>`,
    `<meta property="og:site_name" content="Halal Formosa"/>`,
    `<meta name="twitter:card" content="summary_large_image"/>`,
    `<meta name="twitter:title" content="${escapeAttr(title)}"/>`,
    `<meta name="twitter:description" content="${escapeAttr(description)}"/>`,
    `<meta name="twitter:url" content="${escapeAttr(url)}"/>`,
    `<meta name="twitter:image" content="${escapeAttr(image)}"/>`,
    `<meta property="article:published_time" content="${escapeAttr(a.created_at)}"/>`,
    `<meta property="article:modified_time" content="${escapeAttr(modified)}"/>`,
  ];
  if (a.author_name) {
    tags.push(`<meta property="article:author" content="${escapeAttr(a.author_name)}"/>`);
  }

  tags.push(
    jsonLd("article-jsonld", {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description,
      url,
      inLanguage: "en",
      datePublished: a.created_at,
      dateModified: modified,
      image: [image],
      author: {
        "@type": isAutoSeo ? "Organization" : "Person",
        name: isAutoSeo ? "Halal Formosa" : a.author_name || "Halal Formosa",
      },
      publisher: {
        "@type": "Organization",
        name: "Halal Formosa",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    }),
    jsonLd("article-breadcrumb-jsonld", {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "News", item: `${SITE_URL}/news` },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    })
  );

  const faq = a.content ? extractFaq(a.content) : [];
  if (faq.length) {
    tags.push(
      jsonLd("article-faq-jsonld", {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      })
    );
  }

  // The base page preloads the homepage image; an article does not use it.
  html = html.replace(/<link\s+rel="preload"\s+as="image"\s+href="\/og-image\.png"\s*\/?>/i, "");

  return html.replace(/<\/head>/i, `${tags.join("")}</head>`);
};

const fetchBaseHtml = async (req) => {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || "https";
  const res = await fetch(`${proto}://${host}/index.html`);
  if (!res.ok) throw new Error(`index.html returned ${res.status}`);
  return res.text();
};

const fetchArticle = async (slug) => {
  const select = "id,slug,title,header_image,content,created_at,updated_at,author_name";
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/news?select=${select}&slug=eq.${encodeURIComponent(slug)}&limit=1`,
    { headers: { apikey: SUPABASE_KEY } }
  );
  if (!res.ok) throw new Error(`Supabase returned ${res.status}`);
  const rows = await res.json();
  return rows[0] ?? null;
};

export default async function handler(req, res) {
  const raw = req.query?.slug;
  const slug = decodeURIComponent(Array.isArray(raw) ? raw[0] : raw || "");

  let baseHtml;
  try {
    baseHtml = await fetchBaseHtml(req);
  } catch (e) {
    console.error("article: could not load index.html", e);
    res.statusCode = 502;
    res.end("Temporarily unavailable");
    return;
  }

  const send = (status, body, cache) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", cache);
    res.end(body);
  };
  const PLAIN_CACHE = "public, s-maxage=60";

  // UUID links are redirected to the slug URL by the app, so serve them as is.
  if (!slug || UUID_RE.test(slug)) {
    return send(200, baseHtml, PLAIN_CACHE);
  }

  let article;
  try {
    article = await fetchArticle(slug);
  } catch (e) {
    console.error("article: lookup failed, serving the plain page", e);
    return send(200, baseHtml, PLAIN_CACHE);
  }

  // No such article: let the app show its "not found" page, with a real 404.
  if (!article) return send(404, baseHtml, PLAIN_CACHE);

  try {
    return send(
      200,
      renderArticleHtml(baseHtml, article),
      "public, s-maxage=300, stale-while-revalidate=86400"
    );
  } catch (e) {
    console.error("article: render failed, serving the plain page", e);
    return send(200, baseHtml, PLAIN_CACHE);
  }
}
