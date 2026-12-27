<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import GuideImage from "@/components/GuideImage.vue";
import { HOME_GUIDES } from "@/data/homeGuides";
import { locale, t } from "@/i18n";
import { TOP_ARTICLES } from "@/lib/articleSeo";
import { guideGroup, type GuideGroup } from "@/lib/guides";
import { type ArticleRow, fetchArticleList, type GuideLink } from "@/lib/siteData";

// The lead story is the first of the homepage guides, chosen by hand in
// src/data/homeGuides.ts. It and the "Start here" links show without the database.
const LEAD = HOME_GUIDES[0]!;
const GROUPS: GuideGroup[] = ["area", "dish", "know"];

const articles = ref<ArticleRow[]>([]);
const loading = ref(true);
const failed = ref(false);

const lead = computed<GuideLink>(() => articles.value.find((a) => a.slug === LEAD.slug) ?? LEAD);
// Everything at the top of the page is left out below, so no article is listed twice.
const AT_THE_TOP = new Set([LEAD.slug, ...TOP_ARTICLES.map((a) => a.slug)]);
const inGroup = (group: GuideGroup) =>
  articles.value.filter((a) => !AT_THE_TOP.has(a.slug) && guideGroup(a.title) === group);

const groups = computed(() =>
  GROUPS.map((name) => ({ name, items: inGroup(name) })).filter((group) => group.items.length)
);
const news = computed(() => inGroup("news"));

const load = async () => {
  loading.value = true;
  failed.value = false;
  try {
    articles.value = await fetchArticleList();
  } catch (error) {
    console.error("Failed to fetch news:", error);
    failed.value = true;
  } finally {
    loading.value = false;
  }
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(locale.value === "zh-tw" ? "zh-TW" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

onMounted(load);
</script>

<template>
  <div>
    <section class="hf-section top">
      <h1>{{ t("newsPage.title") }}</h1>
      <p class="sub">{{ t("newsPage.subtitle") }}</p>

      <div class="opening">
        <RouterLink :to="`/news/${lead.slug}`" class="lead">
          <span class="frame"><GuideImage :guide="lead" sizes="(max-width: 860px) 100vw, 720px" eager /></span>
          <h2>{{ lead.title }}</h2>
        </RouterLink>

        <nav :aria-label="t('newsPage.featuredTitle')">
          <h2>{{ t("newsPage.featuredTitle") }}</h2>
          <ul class="rows">
            <li v-for="item in TOP_ARTICLES" :key="item.slug">
              <RouterLink :to="`/news/${item.slug}`">{{ item.title }}</RouterLink>
            </li>
          </ul>
        </nav>
      </div>
    </section>

    <section v-if="loading" class="hf-section" aria-hidden="true">
      <div class="blank line" />
      <div class="pictures"><div v-for="n in 2" :key="n" class="blank frame" /></div>
    </section>

    <section v-else-if="failed || !articles.length" class="hf-section message" role="status">
      <p>{{ t(failed ? "newsPage.errorLoading" : "newsPage.noArticles") }}</p>
      <button v-if="failed" type="button" class="hf-button" @click="load">{{ t("newsPage.retry") }}</button>
    </section>

    <template v-else>
      <section v-for="group in groups" :key="group.name" class="hf-section group">
        <h2 class="hf-title">{{ t(`newsPage.groups.${group.name}`) }}</h2>

        <div class="pictures">
          <RouterLink v-for="guide in group.items.slice(0, 2)" :key="guide.id" :to="`/news/${guide.slug}`">
            <span class="frame"><GuideImage :guide="guide" sizes="(max-width: 700px) 100vw, 610px" /></span>
            <h3>{{ guide.title }}</h3>
          </RouterLink>
        </div>

        <ul v-if="group.items.length > 2" class="rows">
          <li v-for="guide in group.items.slice(2)" :key="guide.id">
            <RouterLink :to="`/news/${guide.slug}`">{{ guide.title }}</RouterLink>
          </li>
        </ul>
      </section>

      <section v-if="news.length" class="hf-section news">
        <h2 class="hf-title">{{ t("newsPage.groups.news") }}</h2>
        <ul class="rows">
          <li v-for="item in news" :key="item.id">
            <RouterLink :to="`/news/${item.slug}`" class="dated">
              <time :datetime="item.created_at">{{ formatDate(item.created_at) }}</time>
              <span>{{ item.title }}</span>
            </RouterLink>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<style scoped>
.top {
  padding-top: clamp(32px, 4vw, 60px);
  background: var(--ground);
}

h1 {
  max-width: 18ch;
  font-size: clamp(38px, 5.4vw, 72px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.035em;
}

html[lang="zh-tw"] h1 {
  line-height: 1.2;
  letter-spacing: 0;
}

.sub {
  max-width: 62ch;
  margin-top: 20px;
  font-size: 18px;
  line-height: 1.55;
}

.opening {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: clamp(28px, 4vw, 64px);
  margin-top: clamp(32px, 4vw, 52px);
}

.frame {
  display: block;
  height: clamp(210px, 27vw, 360px);
}

.lead .frame {
  height: clamp(230px, 34vw, 460px);
}

.lead h2 {
  margin-top: 16px;
  font-size: clamp(24px, 2.6vw, 34px);
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

nav h2 {
  margin-bottom: 14px;
  font-size: 22px;
  font-weight: 900;
}

.rows {
  border-top: 2px solid var(--line);
}

.rows li {
  border-bottom: 2px solid var(--line);
}

.rows a {
  display: block;
  padding: 15px 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
}

.lead:hover h2,
.pictures a:hover h3,
.rows a:not(.dated):hover,
.dated:hover span {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 5px;
}

.group + .group {
  padding-top: 0;
}

.pictures {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 30px;
}

.pictures h3 {
  margin-top: 14px;
  font-size: clamp(20px, 1.9vw, 25px);
  font-weight: 900;
  line-height: 1.2;
}

.pictures + .rows,
.news .rows {
  margin-top: 30px;
}

.news {
  background: var(--soft);
}

.dated {
  display: grid !important;
  grid-template-columns: 150px minmax(0, 1fr);
  gap: 4px 20px;
}

.dated time {
  color: var(--muted);
  font-weight: 600;
}

.blank {
  border-radius: 14px;
  background: var(--soft);
}

.line {
  width: min(420px, 70%);
  height: 48px;
}

.message {
  text-align: center;
  font-size: 18px;
}

.message button {
  margin-top: 18px;
}

@media (max-width: 860px) {
  .opening {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 700px) {
  .pictures,
  .dated {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
