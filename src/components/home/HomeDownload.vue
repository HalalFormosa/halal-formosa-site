<script setup lang="ts">
import homeShot from "@/assets/home/app-home.webp";
import placeShot from "@/assets/home/app-place.webp";
import PhoneShot from "@/components/home/PhoneShot.vue";
import StoreBadges from "@/components/home/StoreBadges.vue";
import { t } from "@/i18n";
</script>

<template>
  <section id="download" class="hf-section download">
    <div class="text">
      <h2 class="hf-title">{{ t("home.download.title") }}</h2>
      <p>{{ t("home.download.sub") }}</p>
      <StoreBadges />
    </div>

    <div class="phones">
      <PhoneShot :src="homeShot" :alt="t('home.download.homeAlt')" :width="640" :height="1166" />
      <PhoneShot :src="placeShot" :alt="t('home.download.placeAlt')" :width="640" :height="1297" />
    </div>
  </section>
</template>

<style scoped>
.download {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(28px, 5vw, 80px);
  align-items: end;
  padding-bottom: 0;
  background: var(--ground);
}

.text {
  align-self: center;
  padding-bottom: clamp(40px, 5vw, 80px);
}

.text p {
  max-width: 42ch;
  margin: 18px 0 26px;
  font-size: 18px;
  line-height: 1.5;
}

.phones {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(12px, 2vw, 28px);
  align-items: end;
  /* Short enough that both pictures reach the lower edge. */
  aspect-ratio: 1 / 0.82;
  overflow: hidden;
}

/* Both phones start inside the box and run off its lower edge. */
.phones > * {
  align-self: start;
}

.phones > :last-child {
  margin-top: 56px;
}

@media (max-width: 860px) {
  .download {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
}
</style>
