<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppBand from "@/components/AppBand.vue";
import JoinUs from "@/components/JoinUs.vue";
import PlanTable from "@/components/PlanTable.vue";
import { BUSINESS_PLANS, BUSINESS_ROWS, CUSTOMER_ROWS, PRO_PRICES } from "@/data/plans";
import { getMessage, t } from "@/i18n";

type Audience = "customer" | "business";
const AUDIENCES: Audience[] = ["customer", "business"];

const route = useRoute();
const audience = ref<Audience>("customer");

// The homepage links straight to the business plans with /pricing?for=business.
watch(
  () => route.query.for,
  (value) => { audience.value = value === "business" ? "business" : "customer"; },
  { immediate: true }
);

const subtitle = computed(() => t(audience.value === "business" ? "pricing.business.subtitle" : "pricing.subtitle"));

const prices = computed(() => [
  { key: "free", price: "NT$0", period: "" },
  { key: "proWeekly", price: PRO_PRICES.week, period: t("pricing.periods.week") },
  { key: "proMonthly", price: PRO_PRICES.month, period: t("pricing.periods.month") },
  { key: "proAnnual", price: PRO_PRICES.year, period: t("pricing.periods.year") },
]);

const customerPlans = computed(() => [{ title: t("pricing.plans.free.title") }, { title: t("pricingPage.pro") }]);
const businessPlans = computed(() =>
  BUSINESS_PLANS.map(({ key, price }) => ({
    title: t(`pricing.business.plans.${key}.title`),
    price,
    period: t("pricing.periods.mo"),
    note: t(`pricing.business.plans.${key}.subtitle`),
    badge: key === "gold" ? t("pricing.business.plans.gold.badge") : undefined,
  }))
);
const customFeatures = computed(() => getMessage<string[]>("pricing.business.plans.custom.features", []));
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <h1 class="hf-h1">{{ t("pricing.title") }}</h1>
      <p class="hf-sub" aria-live="polite">{{ subtitle }}</p>
      <div class="audience" role="group" :aria-label="t('pricingPage.plansLabel')">
        <button v-for="option in AUDIENCES" :key="option" type="button" :aria-pressed="audience === option" @click="audience = option">
          {{ t(`pricing.audience.${option}`) }}
        </button>
      </div>
    </section>

    <template v-if="audience === 'customer'">
      <section class="hf-section">
        <ul class="prices">
          <li v-for="plan in prices" :key="plan.key" :class="{ year: plan.key === 'proAnnual' }">
            <h2>{{ t(`pricing.plans.${plan.key}.title`) }}</h2>
            <p class="price">{{ plan.price }}<span v-if="plan.period">/{{ plan.period }}</span></p>
            <p>{{ t(`pricing.plans.${plan.key}.subtitle`) }}</p>
            <template v-if="plan.key === 'proAnnual'">
              <p class="save">{{ t("pricing.plans.proAnnual.saveText") }}</p>
              <p class="badge">{{ t("pricing.plans.proAnnual.badge") }}</p>
            </template>
          </li>
        </ul>

        <h2 class="hf-title compare">{{ t("pricingPage.compare") }}</h2>
        <PlanTable :label="t('pricingPage.compare')" :plans="customerPlans" :rows="CUSTOMER_ROWS" labels="pricingPage.rows" :highlight="1" />
      </section>

      <AppBand :title="t('home.download.title')" :text="t('home.download.sub')" />
    </template>

    <template v-else>
      <section class="hf-section">
        <h2 class="sr-only">{{ t("pricingPage.compare") }}</h2>
        <PlanTable :label="t('pricingPage.compare')" :plans="businessPlans" :rows="BUSINESS_ROWS" labels="pricingPage.businessRows" :highlight="2" />
      </section>

      <section class="hf-section custom">
        <div>
          <h2 class="hf-title">{{ t("pricing.business.plans.custom.title") }}</h2>
          <p>{{ t("pricing.business.plans.custom.subtitle") }}</p>
        </div>
        <ul>
          <li v-for="feature in customFeatures" :key="feature">{{ feature }}</li>
        </ul>
        <RouterLink to="/contact" class="hf-button">{{ t("pricing.business.plans.custom.cta") }}</RouterLink>
      </section>
    </template>

    <JoinUs />
  </div>
</template>

<style scoped>
.audience {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 28px;
}

.audience button {
  min-height: 44px;
  padding: 8px 20px;
  border: 2px solid var(--line);
  border-radius: 999px;
  font-weight: 700;
}

.audience button[aria-pressed="true"] {
  border-color: var(--color-ink);
  background: var(--color-ink);
  color: #fff;
}

.dark .audience button[aria-pressed="true"] {
  border-color: var(--text);
  background: var(--text);
  color: var(--color-ink);
}

.prices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(0, 1.35fr);
  overflow: hidden;
  border: 2px solid var(--line);
  border-radius: 16px;
}

.prices li {
  padding: clamp(20px, 2.2vw, 32px);
}

.prices li + li:not(.year) {
  border-left: 2px solid var(--line);
}

.prices h2 {
  font-size: 21px;
  font-weight: 900;
}

.price {
  margin: 14px 0 8px;
  font-family: var(--font-display);
  font-size: clamp(34px, 3.6vw, 50px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.price span {
  font-family: var(--font-sans);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0;
}

.year {
  background: var(--color-ink);
  color: #fff;
}

.dark .year {
  background: var(--card);
}

.save {
  margin-top: 10px;
}

.badge {
  display: inline-block;
  margin-top: 14px;
  padding: 4px 14px;
  border-radius: 999px;
  background: var(--color-logo);
  color: var(--color-ink);
  font-weight: 700;
}

.compare {
  margin: clamp(56px, 7vw, 96px) 0 20px;
}

.custom {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  gap: 24px clamp(28px, 5vw, 80px);
  align-items: center;
  background: var(--ground);
}

.custom p {
  margin-top: 12px;
  font-size: 18px;
}

.custom li {
  padding: 5px 0;
  font-size: 18px;
  font-weight: 700;
}

.custom .hf-button {
  justify-self: start;
}

@media (max-width: 960px) {
  .prices {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .prices .year {
    grid-column: 1 / -1;
  }

  .custom {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 700px) {
  .prices {
    grid-template-columns: minmax(0, 1fr);
  }

  .prices li + li:not(.year) {
    border-top: 2px solid var(--line);
    border-left: 0;
  }

  .price {
    margin-top: 6px;
    font-size: 38px;
  }
}
</style>
