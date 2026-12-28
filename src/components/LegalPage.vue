<script setup lang="ts">
import { computed } from "vue";
import ReadingLayout from "@/components/ReadingLayout.vue";
import { getMessage, t } from "@/i18n";
import { articleId } from "@/lib/legal";

/** Shows a legal text from the locale files, for example "privacyPage". */
const props = defineProps<{ page: string }>();

type LegalSection = {
  title: string;
  text?: string;
  list?: string[];
  ordered?: { title: string; list?: string[] }[];
};

const sections = computed(() =>
  getMessage<LegalSection[]>(`${props.page}.sections`, []).map((section, i) => ({
    ...section,
    id: articleId(section.title, i),
  }))
);
const contents = computed(() => sections.value.map(({ id, title }) => ({ id, text: title })));
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <h1 class="hf-h1">{{ t(`${page}.title`) }}</h1>
      <p class="hf-sub">
        {{ t(`${page}.effectiveDate`) }}<br />
        {{ t(`${page}.lastUpdated`) }}
      </p>
    </section>

    <ReadingLayout :contents="contents">
      <div class="legal">
        <p>{{ t(`${page}.intro`) }}</p>

        <section v-for="section in sections" :key="section.id">
          <h2 :id="section.id">{{ section.title }}</h2>
          <p v-if="section.text">{{ section.text }}</p>

          <!-- The locale files hold a little markup: bold text and one link. -->
          <ul v-if="section.list">
            <li v-for="item in section.list" :key="item" v-html="item"></li>
          </ul>

          <ol v-if="section.ordered">
            <li v-for="item in section.ordered" :key="item.title">
              <strong>{{ item.title }}</strong>
              <ul v-if="item.list">
                <li v-for="subItem in item.list" :key="subItem" v-html="subItem"></li>
              </ul>
            </li>
          </ol>
        </section>

        <slot />
      </div>
    </ReadingLayout>
  </div>
</template>

<style scoped>
.legal {
  max-width: 620px;
  font-size: 17.5px;
  line-height: 1.7;
  overflow-wrap: break-word;
}

h2 {
  margin: 1.9em 0 0.6em;
  scroll-margin-top: calc(var(--header-height) + 24px);
  font-size: clamp(22px, 2.1vw, 27px);
  font-weight: 900;
  line-height: 1.2;
}

ul {
  padding-left: 1.25em;
  list-style: disc;
}

ol {
  padding-left: 1.4em;
  list-style: decimal;
}

li {
  margin-bottom: 0.6em;
}

li ul {
  margin-top: 0.5em;
}

li::marker {
  color: var(--muted);
}

.legal :deep(strong) {
  font-weight: 800;
}

.legal :deep(a) {
  color: inherit;
  font-weight: 700;
  text-underline-offset: 3px;
}
</style>
