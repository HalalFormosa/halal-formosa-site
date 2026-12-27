<script setup lang="ts">
import { computed } from "vue";
import type { Audience } from "@/data/plans";
import { getMessage, t } from "@/i18n";

type Question = { q: string; a: string };

const props = defineProps<{ model: Audience }>();

const steps = computed(() => getMessage<string[]>(`pricingPage.models.${props.model}.steps`, []));
const questions = computed(() => getMessage<Question[]>(`pricingPage.models.${props.model}.questions`, []));
</script>

<template>
  <section class="hf-section details" :class="{ single: !steps.length }">
    <div v-if="steps.length">
      <h2 class="hf-title">{{ t("pricingPage.steps") }}</h2>
      <ol>
        <li v-for="step in steps" :key="step">{{ step }}</li>
      </ol>
    </div>
    <div>
      <h2 class="hf-title">{{ t("pricingPage.questions") }}</h2>
      <dl>
        <div v-for="item in questions" :key="item.q">
          <dt>{{ item.q }}</dt>
          <dd>{{ item.a }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.details {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 48px clamp(28px, 5vw, 80px);
  background: var(--soft);
}

.single {
  grid-template-columns: minmax(0, 70ch);
}

ol {
  display: grid;
  gap: 20px;
  margin-top: 24px;
  counter-reset: step;
}

li {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  font-size: 18px;
  counter-increment: step;
}

li::before {
  content: counter(step);
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 900;
  line-height: 1.1;
}

dl {
  display: grid;
  gap: 20px;
  margin-top: 24px;
}

dt {
  font-size: 19px;
  font-weight: 900;
}

dd {
  margin-top: 4px;
}

@media (max-width: 860px) {
  .details {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
