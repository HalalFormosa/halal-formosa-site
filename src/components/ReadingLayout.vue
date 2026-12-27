<script setup lang="ts">
import { t } from "@/i18n";

/** A narrow text column with "On this page" links beside it. */
defineProps<{ contents: { id: string; text: string }[] }>();

// The list starts open beside the text and closed above it on small screens.
const wide = window.matchMedia("(min-width: 961px)").matches;
</script>

<template>
  <div class="hf-section layout" :class="{ single: !contents.length }">
    <aside v-if="contents.length">
      <details :open="wide">
        <summary>{{ t("newsPage.onThisPage") }}</summary>
        <ul>
          <li v-for="item in contents" :key="item.id">
            <a :href="`#${item.id}`">{{ item.text }}</a>
          </li>
        </ul>
      </details>
    </aside>

    <div class="main"><slot /></div>
  </div>
</template>

<style scoped>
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

a {
  display: block;
  padding: 9px 0;
  font-weight: 600;
  line-height: 1.35;
}

a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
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
</style>
