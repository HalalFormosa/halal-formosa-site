<script setup lang="ts">
import { SUPPORTERS } from "@/data/supporters";
import { t, tp } from "@/i18n";
</script>

<template>
  <section id="testimonials" class="hf-section people">
    <h2 class="hf-title">{{ t("home.people.title") }}</h2>

    <div class="quotes">
      <figure class="lead">
        <blockquote>{{ t("home.people.leadQuote") }}</blockquote>
        <figcaption>{{ t("home.people.leadBy") }}</figcaption>
      </figure>
      <figure>
        <blockquote>{{ t("home.people.secondQuote") }}</blockquote>
        <figcaption>{{ t("home.people.secondBy") }}</figcaption>
      </figure>
    </div>

    <h3>{{ tp("home.people.supporters", { count: SUPPORTERS.length }) }}</h3>
    <ul class="logos">
      <li v-for="supporter in SUPPORTERS" :key="supporter.name">
        <a :href="supporter.url" target="_blank" rel="noopener noreferrer" :title="supporter.name">
          <img :src="supporter.logo" :alt="supporter.name" loading="lazy" decoding="async" />
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.people {
  background: var(--ground);
}

.quotes {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: clamp(28px, 5vw, 80px);
  margin-top: 32px;
}

blockquote {
  font-size: 18px;
  line-height: 1.55;
}

.lead blockquote {
  font-family: var(--font-display);
  font-size: clamp(24px, 2.8vw, 38px);
  font-weight: 900;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

html[lang="zh-tw"] .lead blockquote {
  line-height: 1.4;
  letter-spacing: 0;
}

figcaption {
  margin-top: 14px;
  font-weight: 700;
}

h3 {
  margin-top: clamp(40px, 5vw, 64px);
  font-size: 20px;
  font-weight: 900;
}

.logos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
  gap: 10px;
  margin-top: 16px;
}

/* The logos are drawn on white, so their tiles stay white in dark mode. */
.logos a {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 92px;
  padding: 12px;
  border-radius: 10px;
  background: #fff;
}

.logos a:hover {
  box-shadow: inset 0 0 0 3px var(--color-logo);
}

.logos img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

@media (max-width: 760px) {
  .quotes {
    grid-template-columns: minmax(0, 1fr);
  }

  .logos {
    grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
    gap: 8px;
  }

  .logos a {
    height: 74px;
    padding: 8px;
  }
}
</style>
