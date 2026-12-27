<script setup lang="ts">
import { computed } from "vue";
import { TRIAL_LINKS } from "@/data/plans";
import { getMessage, t } from "@/i18n";

type Limit = { label: string; value: string };

const props = defineProps<{ model: keyof typeof TRIAL_LINKS }>();

const path = computed(() => `pricingPage.models.${props.model}`);
const limits = computed(() => getMessage<Limit[]>(`${path.value}.limits`, []));
/** Sellers have two levels: home sellers can join now, registered businesses later. */
const twoLevels = computed(() => props.model === "seller");
</script>

<template>
  <section class="hf-section offer" :class="{ levels: twoLevels }">
    <div class="level">
      <template v-if="twoLevels">
        <h2>{{ t(`${path}.level.title`) }}</h2>
        <p class="status">{{ t(`${path}.status`) }}</p>
        <p>{{ t(`${path}.level.text`) }}</p>
      </template>
      <h2 v-else class="status">{{ t(`${path}.status`) }}</h2>
      <h3>{{ t("pricingPage.later") }}</h3>
      <p>{{ t(`${path}.later`) }}</p>
      <a :href="TRIAL_LINKS[model]" target="_blank" rel="noopener" class="hf-button">{{ t(`${path}.cta`) }}</a>
    </div>

    <div v-if="twoLevels" class="level">
      <h2>{{ t(`${path}.next.title`) }}</h2>
      <p class="status">{{ t(`${path}.next.status`) }}</p>
      <p>{{ t(`${path}.next.text`) }}</p>
      <RouterLink to="/contact" class="hf-link">{{ t(`${path}.next.cta`) }}</RouterLink>
    </div>

    <div class="limits">
      <h3>{{ t("pricingPage.limits") }}</h3>
      <dl>
        <div v-for="limit in limits" :key="limit.label">
          <dt>{{ limit.label }}</dt>
          <dd>{{ limit.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.offer {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 36px clamp(28px, 5vw, 80px);
  align-items: start;
}

.levels {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  align-items: stretch;
}

.levels .level,
.limits {
  padding: clamp(20px, 2.4vw, 32px);
  border: 2px solid var(--line);
  border-radius: 16px;
}

.levels .limits {
  grid-column: 1 / -1;
}

h2:not(.status) {
  font-size: 23px;
  font-weight: 900;
}

.status {
  margin-bottom: 24px;
  font-family: var(--font-display);
  font-size: clamp(42px, 5vw, 64px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
}

.levels .status {
  margin: 10px 0 14px;
  font-size: clamp(38px, 4vw, 52px);
}

h3 {
  font-size: 21px;
  font-weight: 900;
}

.levels .level h3 {
  margin-top: 18px;
}

.level p:not(.status) {
  max-width: 46ch;
  margin-top: 8px;
  font-size: 18px;
}

.hf-button,
.hf-link {
  margin-top: 24px;
}

dl {
  margin-top: 10px;
}

dl div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2px 20px;
  padding: 12px 0;
  border-top: 2px solid var(--line);
}

dl div:first-child {
  border-top: 0;
}

dd {
  font-weight: 700;
}

@media (max-width: 860px) {
  .offer {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  dl div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
