<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Menu, Moon, Sun, X } from "lucide-vue-next";
import logo from "@/assets/logo.png";
import { locale, setLocale, t } from "@/i18n";
import { goToSection } from "@/lib/sections";
import { isDarkTheme, toggleTheme } from "@/theme";

const router = useRouter();
const route = useRoute();
const menuOpen = ref(false);

// Sections of the homepage have an id; the other links are pages.
const links: Array<{ labelKey: string; section?: string; to: string }> = [
  { labelKey: "header.nav.scan", section: "scan", to: "/#scan" },
  { labelKey: "header.nav.places", section: "places", to: "/#places" },
  { labelKey: "header.nav.guides", to: "/news" },
  { labelKey: "header.nav.pricing", section: "pricing", to: "/#pricing" },
];

const otherLocale = computed(() => (locale.value === "en" ? "zh-tw" : "en"));
const otherLocaleName = computed(() => (locale.value === "en" ? "中文" : "English"));

const follow = (link: { section?: string; to: string }) => {
  menuOpen.value = false;
  if (link.section) void goToSection(router, link.section);
  else void router.push(link.to);
};

const isCurrent = (link: { section?: string; to: string }) =>
  !link.section && route.path.startsWith(link.to);

watch(() => route.fullPath, () => { menuOpen.value = false; });
</script>

<template>
  <header @keydown.esc="menuOpen = false">
    <nav :aria-label="t('header.navLabel')">
      <RouterLink to="/" class="brand">
        <img :src="logo" alt="" width="40" height="40" />
        <span>{{ t("common.brand") }}</span>
      </RouterLink>

      <div class="links">
        <a
          v-for="link in links"
          :key="link.to"
          :href="link.to"
          :aria-current="isCurrent(link) ? 'page' : undefined"
          @click.exact.prevent="follow(link)"
        >{{ t(link.labelKey) }}</a>
      </div>

      <button type="button" class="wide-only text-button" :lang="otherLocale" @click="setLocale(otherLocale)">
        {{ otherLocaleName }}
      </button>
      <button
        type="button"
        class="wide-only icon-button"
        :aria-label="isDarkTheme ? t('header.themeLight') : t('header.themeDark')"
        @click="toggleTheme($event)"
      >
        <Sun v-if="isDarkTheme" :size="21" aria-hidden="true" />
        <Moon v-else :size="21" aria-hidden="true" />
      </button>

      <a href="/#download" class="hf-button" @click.exact.prevent="follow({ section: 'download', to: '/#download' })">
        {{ t("header.getApp") }}
      </a>

      <button
        type="button"
        class="icon-button menu-button"
        :aria-label="menuOpen ? t('header.closeMenu') : t('header.openMenu')"
        :aria-expanded="menuOpen"
        aria-controls="site-menu"
        @click="menuOpen = !menuOpen"
      >
        <X v-if="menuOpen" :size="26" aria-hidden="true" />
        <Menu v-else :size="26" aria-hidden="true" />
      </button>
    </nav>

    <div v-show="menuOpen" id="site-menu" class="menu">
      <a v-for="link in links" :key="link.to" :href="link.to" @click.exact.prevent="follow(link)">{{ t(link.labelKey) }}</a>
      <RouterLink to="/about">{{ t("header.nav.about") }}</RouterLink>
      <RouterLink to="/faq">{{ t("header.nav.faq") }}</RouterLink>
      <RouterLink to="/contact">{{ t("header.nav.contact") }}</RouterLink>
      <button type="button" :lang="otherLocale" @click="setLocale(otherLocale)">{{ otherLocaleName }}</button>
      <button type="button" @click="toggleTheme($event)">
        {{ isDarkTheme ? t("header.themeLight") : t("header.themeDark") }}
      </button>
    </div>
  </header>
</template>

<style scoped>
header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--ground);
}

nav {
  display: flex;
  align-items: center;
  gap: clamp(6px, 1vw, 14px);
  height: var(--header-height);
  padding: 0 max(20px, calc((100vw - 1240px) / 2));
  font-weight: 700;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: auto;
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 900;
  white-space: nowrap;
}

.brand img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.links {
  display: flex;
  gap: clamp(4px, 1vw, 14px);
}

.links a,
.text-button {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 8px;
  white-space: nowrap;
}

.links a:hover,
.links a[aria-current],
.text-button:hover {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 6px;
}

.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
}

.icon-button:hover {
  background: rgb(27 21 18 / 0.1);
}

.dark .icon-button:hover {
  background: rgb(255 255 255 / 0.12);
}

.menu-button,
.menu {
  display: none;
}

@media (max-width: 860px) {
  .links,
  .wide-only {
    display: none;
  }

  .menu-button {
    display: inline-flex;
    margin-right: -10px;
  }

  .brand {
    gap: 7px;
    font-size: 17px;
  }

  .brand img {
    width: 34px;
    height: 34px;
  }

  nav .hf-button {
    padding: 6px 14px;
    font-size: 15px;
  }

  /* v-show hides it with an inline style, which wins over this. */
  .menu {
    position: absolute;
    inset: 100% 0 auto;
    display: grid;
    max-height: calc(100dvh - var(--header-height));
    padding: 4px 20px 20px;
    overflow-y: auto;
    background: var(--ground);
    box-shadow: 0 20px 30px -14px rgb(60 10 10 / 0.35);
  }

  .menu a,
  .menu button {
    min-height: 52px;
    padding: 12px 0;
    border-bottom: 2px solid var(--line);
    font-size: 18px;
    font-weight: 700;
    text-align: left;
  }

  .menu > :last-child {
    border-bottom: 0;
  }
}

@media (max-width: 350px) {
  .brand span {
    display: none;
  }
}
</style>
