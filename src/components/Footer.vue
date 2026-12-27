<script setup lang="ts">
import { useRouter } from "vue-router";
import logo from "@/assets/logo.png";
import { t } from "@/i18n";
import { goToSection } from "@/lib/sections";

const router = useRouter();

const productLinks = [
  { id: "scan", labelKey: "header.nav.scan" },
  { id: "places", labelKey: "header.nav.places" },
  { id: "pricing", labelKey: "header.nav.pricing" },
  { id: "download", labelKey: "common.download" },
];

const companyLinks = [
  { to: "/about", labelKey: "header.nav.about" },
  { to: "/news", labelKey: "header.nav.guides" },
  { to: "/faq", labelKey: "header.nav.faq" },
  { to: "/contact", labelKey: "header.nav.contact" },
];

const socialLinks = [
  { href: "https://www.instagram.com/halalformosa/", labelKey: "common.instagram" },
  { href: "https://www.tiktok.com/@halalformosa", labelKey: "common.tiktok" },
  { href: "https://www.youtube.com/@HalalFormosa", labelKey: "common.youtube" },
];
</script>

<template>
  <footer>
    <div class="columns">
      <div class="brand">
        <RouterLink to="/">
          <img :src="logo" alt="" width="44" height="44" loading="lazy" />
          <span>{{ t("common.brand") }}</span>
        </RouterLink>
        <p>{{ t("footer.tagline") }}</p>
      </div>

      <div>
        <h2>{{ t("footer.product") }}</h2>
        <ul>
          <li v-for="link in productLinks" :key="link.id">
            <a :href="`/#${link.id}`" @click.exact.prevent="goToSection(router, link.id)">{{ t(link.labelKey) }}</a>
          </li>
        </ul>
      </div>

      <div>
        <h2>{{ t("footer.company") }}</h2>
        <ul>
          <li v-for="link in companyLinks" :key="link.to">
            <RouterLink :to="link.to">{{ t(link.labelKey) }}</RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h2>{{ t("footer.connect") }}</h2>
        <ul>
          <li v-for="link in socialLinks" :key="link.href">
            <a :href="link.href" target="_blank" rel="noopener noreferrer">{{ t(link.labelKey) }}</a>
          </li>
        </ul>
      </div>
    </div>

    <div class="launches">
      <a href="https://fazier.com/launches/halal-formosa" target="_blank" rel="noopener noreferrer">
        <img src="https://fazier.com/api/v1/public/badges/embed_image.svg?launch_id=8434&badge_type=featured&theme=dark" width="200" alt="Fazier badge" loading="lazy" />
      </a>
      <a href="https://peerpush.net/p/halal-formosa" target="_blank" rel="noopener noreferrer">
        <img src="https://peerpush.net/p/halal-formosa/badge.png" width="180" alt="Halal Formosa badge" loading="lazy" />
      </a>
    </div>

    <div class="legal">
      <div>
        <p>{{ t("footer.copyright") }}</p>
        <p>
          {{ t("footer.poweredBy") }}
          <a href="https://www.yiqiconsultant.com/" target="_blank" rel="noopener noreferrer">YiQi Global Consulting (藝啟文創行銷有限公司)</a>
        </p>
      </div>
      <div class="legal-links">
        <RouterLink to="/privacy">{{ t("footer.privacyPolicy") }}</RouterLink>
        <RouterLink to="/terms">{{ t("footer.termsOfService") }}</RouterLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
footer {
  padding: clamp(44px, 5vw, 72px) max(20px, calc((100vw - 1240px) / 2)) 32px;
  background: var(--color-ink);
  color: #fff;
}

footer :focus-visible {
  outline-color: #fff;
}

.columns {
  display: grid;
  grid-template-columns: 1.6fr repeat(3, 1fr);
  gap: 32px;
}

.brand a {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-display);
  font-size: 23px;
  font-weight: 900;
}

.brand p {
  max-width: 26ch;
  margin-top: 12px;
}

h2 {
  font-size: 18px;
  font-weight: 900;
}

ul {
  margin-top: 8px;
}

li a {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
}

li a:hover,
.legal a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.launches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin-top: 36px;
}

.legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px 32px;
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid #5a4d48;
  font-size: 15px;
}

.legal p + p {
  margin-top: 4px;
}

.legal-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
}

@media (max-width: 760px) {
  .columns {
    grid-template-columns: 1fr 1fr;
  }

  .brand {
    grid-column: 1 / -1;
  }

  li a {
    min-height: 44px;
  }
}
</style>
