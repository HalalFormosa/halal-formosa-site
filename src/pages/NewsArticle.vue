<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, nextTick, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import GuideImage from "@/components/GuideImage.vue";
import StoreBadges from "@/components/home/StoreBadges.vue";
import { supabase } from "@/lib/supabase";
import { t, tp, locale } from "@/i18n";
import { addPlaceLinks, mentionsPlaces, prepareArticle } from "@/lib/articleBody";
import { getArticleSeo, hasArticleMeta, NOINDEX_SLUGS } from "@/lib/articleSeo";
import { guideGroup, type PlaceName } from "@/lib/guides";
import { type ArticleRow, fetchArticleList, fetchPlaceNames, type GuideLink } from "@/lib/siteData";

const SITE_URL = "https://halalformosa.com";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const ROBOTS_INDEX = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const ARTICLE_LD_IDS = ["article-jsonld", "article-faq-jsonld", "article-breadcrumb-jsonld"];

type NewsArticle = {
  id: string;
  slug: string | null;
  title: string;
  header_image: string | null;
  content: string | null;
  created_at: string;
  updated_at: string | null;
  author_name: string | null;
};

const route = useRoute();
const router = useRouter();
const article = ref<NewsArticle | null>(null);
const loading = ref(true);
const error = ref(false);
const copied = ref(false);
// The contents list starts open beside the text and closed above it on small screens.
const wide = window.matchMedia("(min-width: 961px)").matches;

const fetchArticle = async () => {
  try {
    loading.value = true;
    error.value = false;
    article.value = null;

    const param = route.params.id as string;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(param);

    const query = supabase
      .from("news")
      .select("id, slug, title, header_image, content, created_at, updated_at, author_name");

    const { data, error: fetchError } = await (
      isUuid ? query.eq("id", param) : query.eq("slug", param)
    ).single();

    if (fetchError) throw fetchError;

    // An article opened by its UUID but that has a slug belongs at the slug URL.
    // Move there so only one URL per article is shown and shared.
    if (isUuid && data.slug) {
      await router.replace({ path: `/news/${data.slug}`, query: route.query, hash: route.hash });
      return;
    }

    article.value = data;
  } catch (e) {
    console.error("Failed to fetch article:", e);
    error.value = true;
    applyNotFoundMeta();
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString(locale.value === "zh-tw" ? "zh-TW" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const readingTime = computed(() => {
  if (!article.value?.content) return 1;
  const text = article.value.content.replace(/<[^>]*>/g, "");
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
});

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    // Fallback: select and copy
  }
};

const prepared = computed(() => prepareArticle(article.value?.content ?? ""));

// The names of the places in the app, loaded after the article so they never delay it.
const places = ref<PlaceName[]>([]);
const bodyHtml = computed(() =>
  places.value.length
    ? addPlaceLinks(prepared.value.html, places.value, t("newsPage.openInApp"))
    : prepared.value.html
);

const isNews = computed(() => !!article.value && guideGroup(article.value.title) === "news");
const picture = computed<GuideLink>(() => ({
  slug: article.value?.slug ?? "",
  title: article.value?.title ?? "",
  header_image: article.value?.header_image ?? null,
}));

// Imported articles carry the name of the tool; the search data already says Halal Formosa.
const author = computed(() =>
  article.value?.author_name === "AutoSEO" ? "Halal Formosa" : article.value?.author_name
);

const allArticles = ref<ArticleRow[]>([]);
const more = computed(() => {
  const current = article.value;
  if (!current) return [];
  const group = guideGroup(current.title);
  const others = allArticles.value.filter((a) => a.id !== current.id);
  const same = others.filter((a) => guideGroup(a.title) === group);
  // A small group is topped up with other guides, never with old announcements.
  const rest = others.filter((a) => guideGroup(a.title) !== group && guideGroup(a.title) !== "news");
  return [...same, ...rest].slice(0, 4);
});

// Extras around the article. If one cannot load, the article is still complete.
const loadExtras = async () => {
  if (!allArticles.value.length) {
    fetchArticleList().then((rows) => { allArticles.value = rows; }, console.error);
  }
  if (!places.value.length && !isNews.value && mentionsPlaces(prepared.value.html)) {
    fetchPlaceNames().then((rows) => { places.value = rows; }, console.error);
  }
};

// The section a link points to does not exist until the article has loaded.
const scrollToHash = async () => {
  if (!route.hash) return;
  await nextTick();
  document.getElementById(decodeURIComponent(route.hash.slice(1)))?.scrollIntoView();
};

watch(article, (current) => {
  if (!current) return;
  loadExtras();
  scrollToHash();
}, { flush: "post" });

// Links to our own pages inside the text open without reloading the whole site.
const onBodyClick = (event: MouseEvent) => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest("a");
  if (!link || link.getAttribute("href")?.startsWith("#")) return;
  const url = new URL(link.href, window.location.href);
  const ours = url.origin === window.location.origin || url.origin === SITE_URL;
  if (!ours || !/^\/(news(\/[^/.]+)?\/?)?$/.test(url.pathname)) return;
  event.preventDefault();
  router.push(url.pathname + url.search + url.hash);
};

const setMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const removeMeta = (attr: "name" | "property", key: string) => {
  document.querySelector(`meta[${attr}="${key}"]`)?.remove();
};

const setCanonical = (href: string) => {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

const setJsonLd = (id: string, payload: object) => {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
};

// Build FAQPage data from the "Frequently Asked Questions" section of the body:
// an h2 followed by h3 questions, each answered by the paragraphs after it.
const extractFaq = (html: string) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const heading = [...doc.querySelectorAll("h2")].find((h) =>
    /frequently asked questions|^faqs?$/i.test(h.textContent?.trim() ?? "")
  );
  if (!heading) return [];

  const items: { q: string; a: string }[] = [];
  let current: { q: string; a: string[] } | null = null;
  const flush = () => {
    if (current && current.a.length) items.push({ q: current.q, a: current.a.join(" ") });
    current = null;
  };

  for (let el = heading.nextElementSibling; el && el.tagName !== "H2"; el = el.nextElementSibling) {
    if (el.tagName === "H3") {
      flush();
      current = { q: el.textContent?.trim() ?? "", a: [] };
    } else if (current && (el.tagName === "P" || el.tagName === "UL" || el.tagName === "OL")) {
      const text = el.textContent?.replace(/\s+/g, " ").trim();
      if (text) current.a.push(text);
    }
  }
  flush();
  return items.filter((i) => i.q);
};

// Cut at a word boundary so snippets do not end mid-word.
const trimTo = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}...`;
};

const applyNotFoundMeta = () => {
  // The server found the article, so this is a failed request, not a missing
  // page. Do not mark a real article noindex because of it.
  if (hasArticleMeta(`${SITE_URL}/news/${route.params.id}`)) return;
  document.title = "Article not found - Halal Formosa";
  setMeta("name", "robots", "noindex,follow");
};

// Inject SEO meta tags and JSON-LD structured data
const injectSeoMeta = () => {
  const a = article.value;
  if (!a) return;

  const slug = a.slug || (route.params.id as string);
  const override = a.slug ? getArticleSeo(a.slug) : undefined;
  const url = `${SITE_URL}/news/${slug}`;

  const title = override?.title ?? `${a.title} - Halal Formosa`;
  const plainText = (a.content ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const description = override?.description ?? trimTo(plainText, 155);
  const image = a.header_image || DEFAULT_OG_IMAGE;
  const modified = a.updated_at || a.created_at;

  document.title = title;
  setCanonical(url);
  setMeta("name", "description", description);
  setMeta(
    "name",
    "robots",
    a.slug && NOINDEX_SLUGS.has(a.slug) ? "noindex,follow" : ROBOTS_INDEX
  );

  // Open Graph
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:type", "article");
  setMeta("property", "og:url", url);
  setMeta("property", "og:image", image);
  setMeta("property", "og:site_name", "Halal Formosa");

  // Twitter Card
  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:url", url);
  setMeta("name", "twitter:image", image);

  // Article-specific OG tags
  setMeta("property", "article:published_time", a.created_at);
  setMeta("property", "article:modified_time", modified);
  if (a.author_name) setMeta("property", "article:author", a.author_name);

  // Article structured data
  setJsonLd("article-jsonld", {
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
      "@type": a.author_name === "AutoSEO" ? "Organization" : "Person",
      name: a.author_name === "AutoSEO" ? "Halal Formosa" : a.author_name || "Halal Formosa",
    },
    publisher: {
      "@type": "Organization",
      name: "Halal Formosa",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  });

  // Breadcrumbs: Home > News > Article
  setJsonLd("article-breadcrumb-jsonld", {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "News", item: `${SITE_URL}/news` },
      { "@type": "ListItem", position: 3, name: a.title, item: url },
    ],
  });

  // FAQ structured data, only when the article really has a FAQ section
  const faq = a.content ? extractFaq(a.content) : [];
  if (faq.length) {
    setJsonLd("article-faq-jsonld", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  } else {
    document.getElementById("article-faq-jsonld")?.remove();
  }
};

// Leaving an article must not leave its image, dates or schema on the next page.
const clearArticleMeta = () => {
  ARTICLE_LD_IDS.forEach((id) => document.getElementById(id)?.remove());
  removeMeta("property", "article:published_time");
  removeMeta("property", "article:modified_time");
  removeMeta("property", "article:author");
  setMeta("property", "og:image", DEFAULT_OG_IMAGE);
  setMeta("name", "twitter:image", DEFAULT_OG_IMAGE);
  setMeta("name", "robots", ROBOTS_INDEX);
};

watch(() => article.value, injectSeoMeta);

// The same component is reused when only the :id changes, so refetch then.
watch(
  () => route.params.id,
  (next, prev) => {
    if (next && next !== prev) fetchArticle();
  }
);

onMounted(fetchArticle);
onBeforeUnmount(clearArticleMeta);
</script>

<template>
  <article v-if="article" class="article" :class="{ news: isNews }">
    <header class="hf-section head">
      <div class="intro">
        <RouterLink to="/news" class="hf-link">{{ t("newsPage.backToArticles") }}</RouterLink>
        <h1>{{ article.title }}</h1>
        <p class="meta">
          <span v-if="author">{{ tp("newsPage.by", { name: author }) }}</span>
          <time :datetime="article.created_at">{{ formatDate(article.created_at) }}</time>
          <span>{{ readingTime }} {{ t("newsPage.minRead") }}</span>
        </p>
      </div>
      <div v-if="article.header_image" class="photo">
        <GuideImage
          :guide="picture"
          :whole="isNews"
          wide
          :alt="article.title"
          sizes="(max-width: 1280px) 100vw, 1240px"
          eager
        />
      </div>
    </header>

    <div class="hf-section layout" :class="{ single: !prepared.toc.length }">
      <aside v-if="prepared.toc.length">
        <details :open="wide">
          <summary>{{ t("newsPage.onThisPage") }}</summary>
          <ul>
            <li v-for="item in prepared.toc" :key="item.id">
              <a :href="`#${item.id}`">{{ item.text }}</a>
            </li>
          </ul>
        </details>
      </aside>

      <div class="main">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div class="body" @click="onBodyClick" v-html="bodyHtml" />
        <p class="share">
          <span>{{ t("newsPage.shareArticle") }}</span>
          <button type="button" class="hf-button" @click="copyLink">
            {{ copied ? t("newsPage.copied") : t("newsPage.copyLink") }}
          </button>
        </p>
      </div>
    </div>

    <section class="hf-section app">
      <div>
        <h2 class="hf-title">{{ t("newsPage.appTitle") }}</h2>
        <p>{{ t("newsPage.appText") }}</p>
      </div>
      <StoreBadges />
    </section>

    <nav v-if="more.length" class="hf-section more" :aria-label="t(isNews ? 'newsPage.moreNews' : 'newsPage.moreGuides')">
      <h2 class="hf-title">{{ t(isNews ? "newsPage.moreNews" : "newsPage.moreGuides") }}</h2>
      <ul>
        <li v-for="item in more" :key="item.id">
          <RouterLink :to="`/news/${item.slug}`">{{ item.title }}</RouterLink>
        </li>
      </ul>
      <RouterLink to="/news" class="hf-link">{{ t("newsPage.backToArticles") }}</RouterLink>
    </nav>
  </article>

  <section v-else-if="error" class="hf-section message" role="status">
    <p>{{ t("newsPage.errorLoading") }}</p>
    <RouterLink to="/news" class="hf-button">{{ t("newsPage.backToArticles") }}</RouterLink>
  </section>

  <section v-else class="hf-section waiting" aria-hidden="true">
    <div class="blank title" />
    <div class="blank picture" />
  </section>
</template>

<style scoped>
.head {
  position: relative;
  padding-top: clamp(16px, 2vw, 28px);
  padding-bottom: 0;
  /* The pink stops halfway down the photo. */
  background: linear-gradient(var(--ground) calc(100% - 130px), var(--page) 0);
}

h1 {
  max-width: 24ch;
  margin-top: 12px;
  font-size: clamp(33px, 4.8vw, 62px);
  font-weight: 900;
  line-height: 1.04;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 22px;
  margin-top: 20px;
  font-weight: 600;
}

.photo {
  height: clamp(240px, 42vw, 540px);
  margin-top: clamp(24px, 3vw, 40px);
}

/* Announcements are mostly posters: shown whole, beside the title. */
.news .head {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: clamp(28px, 5vw, 80px);
  align-items: center;
  padding-bottom: clamp(40px, 5vw, 72px);
  background: var(--ground);
}

.news .photo {
  height: auto;
  margin-top: 0;
}

.news .photo :deep(img) {
  max-height: 640px;
}

.news h1 {
  font-size: clamp(31px, 4vw, 52px);
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 700px) 280px;
  gap: clamp(40px, 7vw, 110px);
  justify-content: space-between;
  padding-top: clamp(36px, 4.5vw, 64px);
}

.layout.single {
  grid-template-columns: minmax(0, 700px);
  justify-content: start;
}

.main {
  min-width: 0;
  grid-area: 1 / 1;
}

aside {
  grid-area: 1 / 2;
}

details {
  position: sticky;
  top: calc(var(--header-height) + 28px);
  max-height: calc(100vh - var(--header-height) - 56px);
  overflow-y: auto;
}

summary {
  padding-bottom: 12px;
  border-bottom: 2px solid var(--line);
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 900;
  cursor: pointer;
}

aside a {
  display: block;
  padding: 9px 0;
  font-weight: 600;
  line-height: 1.35;
}

aside a:hover,
.more li a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}

/* The article text, as stored in the news table. */
.body {
  font-size: 18.5px;
  line-height: 1.7;
  overflow-wrap: break-word;
}

.body :deep(> :first-child) {
  margin-top: 0;
}

.body :deep(p),
.body :deep(ul),
.body :deep(ol),
.body :deep(blockquote) {
  margin: 0 0 1.15em;
}

.body :deep(h1),
.body :deep(h2) {
  margin: 1.9em 0 0.6em;
  font-size: clamp(26px, 2.6vw, 34px);
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.body :deep(h3) {
  margin: 1.6em 0 0.5em;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.25;
}

.body :deep(h2),
.body :deep(h3) {
  scroll-margin-top: calc(var(--header-height) + 24px);
}

.body :deep(ul) {
  padding-left: 1.25em;
  list-style: disc;
}

.body :deep(ol) {
  padding-left: 1.4em;
  list-style: decimal;
}

.body :deep(li) {
  margin-bottom: 0.7em;
}

.body :deep(li)::marker {
  color: var(--muted);
}

.body :deep(strong) {
  font-weight: 800;
}

.body :deep(a[href]:not(.place-link)) {
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: var(--color-logo);
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
}

.body :deep(a[href]:not(.place-link):hover) {
  text-decoration-thickness: 4px;
}

.body :deep(img) {
  display: inline-block;
  max-width: 100%;
  height: auto;
  border-radius: 14px;
}

.body :deep(figure) {
  margin: 1.8em 0;
}

.body :deep(figcaption) {
  max-width: 52ch;
  margin: 10px auto 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.45;
}

.body :deep(blockquote) {
  padding: 18px 22px;
  border-radius: 14px;
  background: var(--soft);
}

.body :deep(blockquote > :last-child) {
  margin-bottom: 0;
}

.body :deep(.place-line) {
  display: block;
  margin: 8px 0 4px;
}

.body :deep(.place-link) {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 4px 16px;
  border: 2px solid var(--line);
  border-radius: 999px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
}

.body :deep(.place-link:hover) {
  border-color: var(--color-logo);
  background: var(--color-logo);
  color: var(--color-ink);
}

.share {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 44px;
  padding-top: 20px;
  border-top: 2px solid var(--line);
  font-weight: 700;
}

.app {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px 60px;
  background: var(--ground);
}

.app p {
  max-width: 48ch;
  margin-top: 14px;
  font-size: 18px;
  line-height: 1.5;
}

.more ul {
  margin: 28px 0 14px;
  border-top: 2px solid var(--line);
}

.more li {
  border-bottom: 2px solid var(--line);
}

.more li a {
  display: block;
  padding: 15px 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
}

.message {
  text-align: center;
  font-size: 18px;
}

.message a {
  margin-top: 18px;
}

.waiting {
  min-height: 90vh;
  background: linear-gradient(var(--ground) 420px, var(--page) 0);
}

.blank {
  border-radius: 14px;
  background: var(--soft);
}

.blank.title {
  width: min(620px, 85%);
  height: 90px;
}

.blank.picture {
  height: clamp(240px, 42vw, 540px);
  margin-top: 60px;
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: minmax(0, 700px);
    justify-content: center;
    gap: 32px;
  }

  .main,
  aside {
    grid-area: auto;
  }

  details {
    position: static;
    max-height: none;
  }
}

@media (max-width: 760px) {
  .news .head {
    grid-template-columns: minmax(0, 1fr);
  }

  .body {
    font-size: 17.5px;
  }
}
</style>
