<script setup lang="ts">
import { computed } from "vue";
import founder from "@/assets/team/founder-rakha.webp";
import coFounder from "@/assets/team/co-founder-sherlis.webp";
import marketing from "@/assets/team/marketing-director-paul.webp";
import { getMessage, t } from "@/i18n";

type Member = { name: string; role: string; description: string[] };
type Milestone = {
  date: string;
  description: string;
  link?: { label: string; url: string };
  extra?: string;
};

// In the order of aboutPage.team in the locale files.
const PEOPLE: { photo: string; instagram: string | null }[] = [
  { photo: founder, instagram: "rakharamadhana" },
  { photo: coFounder, instagram: "sherlisoktaviani" },
  { photo: marketing, instagram: null },
];

const mission = computed(() => getMessage<string[]>("aboutPage.missionParagraphs", []));
const team = computed(() =>
  getMessage<Member[]>("aboutPage.team", []).map((member, i) => ({ ...member, photo: PEOPLE[i]?.photo, instagram: PEOPLE[i]?.instagram }))
);
const timeline = computed(() => [...getMessage<Milestone[]>("aboutPage.timeline", [])].reverse());
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <h1 class="hf-h1">{{ t("aboutPage.title") }}</h1>
      <p class="hf-sub">{{ t("aboutPage.intro") }}</p>
      <p class="brand">{{ t("aboutPage.brandLine") }}</p>
    </section>

    <section class="hf-section pair vision">
      <h2>{{ t("aboutPage.visionTitle") }}</h2>
      <p>{{ t("aboutPage.visionText") }}</p>
    </section>

    <section class="hf-section pair mission">
      <h2>{{ t("aboutPage.missionTitle") }}</h2>
      <div>
        <p v-for="paragraph in mission" :key="paragraph">{{ paragraph }}</p>
      </div>
    </section>

    <section class="hf-section team">
      <h2 class="hf-title">{{ t("aboutPage.teamTitle") }}</h2>
      <ul class="people">
        <li v-for="member in team" :key="member.name">
          <img :src="member.photo" :alt="member.name" width="640" height="800" loading="lazy" />
          <h3>{{ member.name }}</h3>
          <p class="role">{{ member.role }}</p>
          <ul class="work">
            <li v-for="line in member.description" :key="line">{{ line }}</li>
          </ul>
          <a v-if="member.instagram" :href="`https://instagram.com/${member.instagram}`" target="_blank" rel="noopener noreferrer" class="hf-link">
            Instagram: {{ member.instagram }}
          </a>
        </li>
      </ul>
    </section>

    <section class="hf-section">
      <h2 class="hf-title">{{ t("aboutPage.timelineTitle") }}</h2>
      <ol class="timeline">
        <li v-for="item in timeline" :key="item.description">
          <p class="date">{{ item.date }}</p>
          <p>
            {{ item.description }}<a v-if="item.link" :href="item.link.url" target="_blank" rel="noopener noreferrer">{{ item.link.label }}</a>{{ item.extra }}
          </p>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.brand {
  margin-top: 18px;
  font-weight: 700;
}

.pair {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 16px clamp(28px, 5vw, 80px);
}

.pair h2 {
  font-size: 23px;
  font-weight: 900;
}

.vision p {
  max-width: 30ch;
  font-family: var(--font-display);
  font-size: clamp(27px, 3.5vw, 46px);
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

html[lang="zh-tw"] .vision p {
  line-height: 1.35;
  letter-spacing: 0;
}

.mission {
  padding-top: 0;
}

.mission p {
  max-width: 66ch;
  font-size: 18.5px;
  line-height: 1.7;
}

.mission p + p {
  margin-top: 1.1em;
}

.team {
  background: var(--soft);
}

.people {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px clamp(20px, 3vw, 44px);
  margin-top: 32px;
}

img {
  width: 100%;
  height: auto;
  border-radius: 14px;
}

h3 {
  margin-top: 18px;
  font-size: 23px;
  font-weight: 900;
  line-height: 1.2;
}

.role {
  margin-top: 2px;
  font-size: 17px;
  font-weight: 700;
}

.work {
  margin: 12px 0 8px;
}

.work li {
  padding: 5px 0;
  line-height: 1.5;
}

.timeline {
  margin-top: 30px;
  border-top: 2px solid var(--line);
}

.timeline li {
  display: grid;
  grid-template-columns: 220px minmax(0, 72ch);
  gap: 4px clamp(20px, 3vw, 44px);
  padding: 20px 0;
  border-bottom: 2px solid var(--line);
  font-size: 17px;
  line-height: 1.6;
}

.date {
  font-weight: 800;
}

.timeline a {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 860px) {
  .pair,
  .timeline li {
    grid-template-columns: minmax(0, 1fr);
  }

  .people {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  }
}
</style>
