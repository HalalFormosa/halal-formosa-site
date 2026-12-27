<script setup lang="ts">
import appStore from "@/assets/home/app-store.webp";
import googlePlay from "@/assets/home/google-play.webp";
import webApp from "@/assets/home/web-badge.webp";
import { t } from "@/i18n";

const badges = [
  { href: "https://apps.apple.com/tw/app/halal-formosa-halal-taiwan/id6771660859", src: appStore, width: 380, height: 140, altKey: "finalCta.appStoreAlt" },
  { href: "https://play.google.com/store/apps/details?id=com.rcreative.halalformosa", src: googlePlay, width: 400, height: 125, altKey: "finalCta.googlePlayAlt" },
  { href: "https://app.halalformosa.com", src: webApp, width: 390, height: 116, altKey: "finalCta.webAlt" },
];
</script>

<template>
  <div class="badges">
    <a v-for="badge in badges" :key="badge.href" :href="badge.href" target="_blank" rel="noopener noreferrer">
      <img :src="badge.src" :width="badge.width" :height="badge.height" :alt="t(badge.altKey)" />
    </a>
  </div>
</template>

<style scoped>
.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.badges a {
  border-radius: 8px;
}

.badges a:hover {
  opacity: 0.85;
}

.badges img {
  height: 46px;
  width: auto;
}

/* On a phone all three fit on one line; the padding keeps them easy to tap. */
@media (max-width: 480px) {
  .badges {
    display: grid;
    /* Each badge's width-to-height ratio, so they end up equally tall and the
       row keeps its height before the pictures arrive. */
    grid-template-columns: 2.714fr 3.2fr 3.362fr;
    gap: 7px;
  }

  .badges a {
    padding: 5px 0;
  }

  .badges img {
    width: 100%;
    height: auto;
  }
}
</style>
