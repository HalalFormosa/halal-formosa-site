<script setup lang="ts">
import { computed } from "vue";
import { PLAY_RATING, PLAY_URL, REVIEWS } from "@/data/reviews";
import { SUPPORTERS } from "@/data/supporters";
import { locale, t, tp } from "@/i18n";

const checked = computed(() =>
  new Date(`${PLAY_RATING.checked}-15`).toLocaleDateString(locale.value === "zh-tw" ? "zh-TW" : "en-GB", {
    month: "long",
    year: "numeric",
  })
);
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

    <div class="play">
      <div>
        <h3>{{ tp("home.people.playTitle", { stars: PLAY_RATING.stars }) }}</h3>
        <p>{{ tp("home.people.playNote", { count: PLAY_RATING.ratings, date: checked }) }}</p>
      </div>
      <a :href="PLAY_URL" target="_blank" rel="noopener" class="hf-link">{{ t("home.people.playLink") }}</a>
    </div>
    <div class="reviews">
      <figure v-for="review in REVIEWS" :key="review.name" :class="{ 'wide-only': review.wideOnly }">
        <blockquote :lang="review.lang">{{ review.text }}</blockquote>
        <figcaption>
          {{ review.name }}
          <span class="stars" role="img" :aria-label="tp('home.people.stars', { stars: review.stars })">{{ "★".repeat(review.stars) }}</span>
        </figcaption>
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

.play {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 4px 32px;
}

.reviews {
  columns: 3 260px;
  column-gap: clamp(24px, 3vw, 44px);
  margin-top: 20px;
}

.reviews figure {
  padding: 16px 0 24px;
  border-top: 2px solid var(--line);
  break-inside: avoid;
}

.reviews blockquote {
  font-size: 17px;
  line-height: 1.5;
}

.reviews figcaption {
  margin-top: 10px;
}

.stars {
  margin-left: 8px;
  letter-spacing: 0.08em;
  white-space: nowrap;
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

  .reviews .wide-only {
    display: none;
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
