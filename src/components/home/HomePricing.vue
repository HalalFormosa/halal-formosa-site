<script setup lang="ts">
import { computed, ref } from "vue";
import { getMessage, t } from "@/i18n";

type Period = "week" | "month" | "year";

// Same prices as the full comparison in src/components/Pricing.vue.
const PRICES: Record<Period, string> = { week: "NT$39", month: "NT$99", year: "NT$699" };
const PERIODS = Object.keys(PRICES) as Period[];

const period = ref<Period>("year");
const freeFeatures = computed(() => getMessage<string[]>("pricing.plans.free.features", []));
const proFeatures = computed(() => getMessage<string[]>("pricing.plans.proFeatures", []));
</script>

<template>
  <section id="pricing" class="hf-section">
    <h2 class="hf-title">{{ t("home.pricing.title") }}</h2>

    <div class="plans">
      <div class="plan">
        <h3>{{ t("pricing.plans.free.title") }}</h3>
        <p class="price">NT$0</p>
        <p>{{ t("home.pricing.freeNote") }}</p>
        <ul>
          <li v-for="feature in freeFeatures" :key="feature">{{ feature }}</li>
        </ul>
      </div>

      <div class="plan pro">
        <div class="pro-head">
          <h3>{{ t("home.pricing.pro") }}</h3>
          <div class="periods" role="group" :aria-label="t('home.pricing.periodLabel')">
            <button v-for="option in PERIODS" :key="option" type="button" :aria-pressed="period === option" @click="period = option">
              {{ t(`home.pricing.${option}`) }}
            </button>
          </div>
        </div>
        <div aria-live="polite">
          <p class="price">{{ PRICES[period] }}</p>
          <p>{{ t(`home.pricing.${period}Note`) }}</p>
        </div>
        <ul class="wide">
          <li v-for="feature in proFeatures" :key="feature">{{ feature }}</li>
        </ul>
      </div>
    </div>

    <div class="more">
      <RouterLink to="/pricing" class="hf-link">{{ t("home.pricing.compare") }}</RouterLink>
      <p>
        {{ t("home.pricing.business") }}
        <RouterLink :to="{ path: '/pricing', query: { for: 'business' } }" class="hf-link">{{ t("home.pricing.businessLink") }}</RouterLink>
      </p>
    </div>
  </section>
</template>

<style scoped>
.plans {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  margin-top: 32px;
  overflow: hidden;
  border: 2px solid var(--line);
  border-radius: 16px;
}

.plan {
  padding: clamp(22px, 3vw, 40px);
}

.pro {
  background: var(--color-ink);
  color: #fff;
}

.dark .pro {
  background: var(--card);
}

.pro :focus-visible {
  outline-color: #fff;
}

.pro-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
}

.plan:not(.pro) h3 {
  display: flex;
  align-items: center;
  min-height: 44px;
}

h3 {
  font-size: 25px;
  font-weight: 900;
}

.price {
  margin: 12px 0 6px;
  font-family: var(--font-display);
  font-size: clamp(42px, 5vw, 64px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
}

.periods {
  display: flex;
  gap: 6px;
}

.periods button {
  min-height: 44px;
  padding: 6px 15px;
  border: 2px solid #fff;
  border-radius: 999px;
  font-weight: 700;
}

.periods button[aria-pressed="true"] {
  border-color: var(--color-logo);
  background: var(--color-logo);
  color: var(--color-ink);
}

ul {
  margin-top: 22px;
}

.wide {
  columns: 2 190px;
  column-gap: 32px;
}

li {
  padding: 5px 0;
  break-inside: avoid;
}

.more {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 32px;
  margin-top: 18px;
}

@media (max-width: 860px) {
  .plans {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
