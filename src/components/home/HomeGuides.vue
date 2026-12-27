<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { HOME_GUIDE_IMAGES, HOME_GUIDES } from "@/data/homeGuides";
import { t } from "@/i18n";
import { fetchGuides, type GuideLink } from "@/lib/siteData";

const guides = ref<GuideLink[]>(HOME_GUIDES);

const withPicture = computed(() => guides.value.slice(0, 2));
const others = computed(() => guides.value.slice(2));
const pictureFor = (guide: GuideLink) => HOME_GUIDE_IMAGES[guide.slug] ?? guide.header_image;

onMounted(async () => {
  try {
    const current = await fetchGuides(HOME_GUIDES.map((guide) => guide.slug));
    if (current.length) guides.value = current;
  } catch (error) {
    console.error("Could not refresh guides:", error);
  }
});
</script>

<template>
  <section id="news" class="hf-section">
    <h2 class="hf-title">{{ t("home.guides.title") }}</h2>

    <div class="pictures">
      <RouterLink v-for="guide in withPicture" :key="guide.slug" :to="`/news/${guide.slug}`" class="guide">
        <img v-if="pictureFor(guide)" :src="pictureFor(guide)!" alt="" loading="lazy" decoding="async" />
        <h3>{{ guide.title }}</h3>
      </RouterLink>
    </div>

    <ul class="others">
      <li v-for="guide in others" :key="guide.slug">
        <RouterLink :to="`/news/${guide.slug}`">{{ guide.title }}</RouterLink>
      </li>
    </ul>

    <RouterLink to="/news" class="hf-link all">{{ t("home.guides.link") }}</RouterLink>
  </section>
</template>

<style scoped>
.pictures {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 24px;
  margin-top: 32px;
}

.guide img {
  width: 100%;
  height: clamp(220px, 27vw, 370px);
  border-radius: 14px;
  background: var(--soft);
  object-fit: cover;
}

.guide h3 {
  margin-top: 14px;
  font-size: clamp(20px, 1.9vw, 25px);
  font-weight: 900;
  line-height: 1.2;
}

.guide:hover h3,
.others a:hover {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 5px;
}

.others {
  margin-top: 28px;
  border-top: 2px solid var(--line);
}

.others li {
  border-bottom: 2px solid var(--line);
}

.others a {
  display: block;
  padding: 15px 0;
  font-size: 18px;
  font-weight: 700;
}

.all {
  margin-top: 18px;
}

@media (max-width: 700px) {
  .pictures {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
