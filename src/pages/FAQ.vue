<script setup lang="ts">
import { computed } from "vue";
import { getMessage, t } from "@/i18n";

type FaqItem = {
  q: string;
  a: string;
};

// The search data for this page is built from the same list in src/router/index.ts.
const faqs = computed(() => getMessage<FaqItem[]>("faqPage.items", []));
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <h1 class="hf-h1">{{ t("faqPage.title") }}</h1>
      <p class="hf-sub">{{ t("faqPage.subtitle") }}</p>
    </section>

    <section class="hf-section">
      <div class="questions">
        <details v-for="item in faqs" :key="item.q">
          <summary><h2>{{ item.q }}</h2></summary>
          <p>{{ item.a }}</p>
        </details>
      </div>

      <div class="more">
        <h2>{{ t("faqPage.moreTitle") }}</h2>
        <RouterLink to="/contact" class="hf-button">{{ t("faqPage.moreLink") }}</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.questions {
  max-width: 900px;
  border-top: 2px solid var(--line);
}

details {
  border-bottom: 2px solid var(--line);
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 18px 0;
  list-style: none;
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary h2 {
  font-size: clamp(19px, 1.8vw, 22px);
  font-weight: 800;
  line-height: 1.3;
  text-wrap: pretty;
}

summary:hover h2 {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}

/* A plus that becomes a minus when the answer is open. */
summary::after {
  content: "";
  flex: none;
  width: 18px;
  height: 18px;
  background:
    linear-gradient(currentColor 0 0) center / 100% 3px no-repeat,
    linear-gradient(currentColor 0 0) center / 3px 100% no-repeat;
}

details[open] summary::after {
  background: linear-gradient(currentColor 0 0) center / 100% 3px no-repeat;
}

details p {
  max-width: 68ch;
  padding-bottom: 24px;
  font-size: 18px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.more {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 28px;
  margin-top: 40px;
}

.more h2 {
  font-size: 23px;
  font-weight: 900;
}
</style>
