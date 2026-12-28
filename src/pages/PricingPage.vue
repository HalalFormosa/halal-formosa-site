<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import AppBand from "@/components/AppBand.vue";
import PlanDetails from "@/components/pricing/PlanDetails.vue";
import PlannedPlans from "@/components/pricing/PlannedPlans.vue";
import PlanTable from "@/components/PlanTable.vue";
import TrialOffer from "@/components/pricing/TrialOffer.vue";
import { AUDIENCES, BUSINESS_PLANS, BUSINESS_ROWS, CUSTOMER_ROWS, PRO_PRICES, audienceFrom, type Audience } from "@/data/plans";
import { getMessage, t } from "@/i18n";

// Each choice has its own address, for example /pricing?for=business, so it can be linked to and shared.
const route = useRoute();
const audience = computed(() => audienceFrom(route.query.for));
const planLink = (key: Audience) => ({ path: "/pricing", query: key === "customer" ? {} : { for: key } });

const subtitle = computed(() => {
  if (audience.value === "customer") return t("pricing.subtitle");
  if (audience.value === "business") return t("pricing.business.subtitle");
  return t(`pricingPage.models.${audience.value}.text`);
});
const moneyItems = computed(() => getMessage<string[]>("pricingPage.money.items", []));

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
      <nav class="audience" :aria-label="t('pricingPage.plansLabel')">
        <RouterLink v-for="option in AUDIENCES" :key="option" :to="planLink(option)" replace :aria-current="audience === option ? 'true' : undefined">
          {{ t(`pricing.audience.${option}`) }}
        </RouterLink>
      </nav>
    </section>

    <div id="plan">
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

      </template>

      <template v-else-if="audience === 'business'">
        <section class="hf-section">
          <h2 class="sr-only">{{ t("pricingPage.compare") }}</h2>
          <PlanTable :label="t('pricingPage.compare')" :plans="businessPlans" :rows="BUSINESS_ROWS" labels="pricingPage.businessRows" :highlight="2" />
        </section>

        <PlannedPlans model="business" />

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

      <template v-else>
        <TrialOffer :model="audience" />
        <PlannedPlans v-if="audience === 'seller'" model="seller" />
      </template>

      <PlanDetails :model="audience" />
    </div>

    <section class="hf-section overview">
      <h2 class="hf-title">{{ t("pricingPage.overview.title") }}</h2>
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">{{ t("pricingPage.overview.who") }}</th>
            <th role="columnheader" scope="col">{{ t("pricingPage.overview.now") }}</th>
            <th role="columnheader" scope="col">{{ t("pricingPage.overview.later") }}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr v-for="option in AUDIENCES" :key="option" role="row">
            <th role="rowheader" scope="row">
              <RouterLink :to="{ ...planLink(option), hash: '#plan' }" class="hf-link">{{ t(`pricing.audience.${option}`) }}</RouterLink>
            </th>
            <td role="cell">{{ t(`pricingPage.overview.rows.${option}.now`) }}</td>
            <td role="cell" :class="{ none: t(`pricingPage.overview.rows.${option}.later`) === '–' }"><span class="later">{{ t("pricingPage.overview.later") }}: </span>{{ t(`pricingPage.overview.rows.${option}.later`) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="hf-section money">
      <h2 class="hf-title">{{ t("pricingPage.money.title") }}</h2>
      <ul>
        <li v-for="item in moneyItems" :key="item">{{ item }}</li>
      </ul>
    </section>

    <AppBand v-if="audience === 'customer'" :title="t('home.download.title')" :text="t('home.download.sub')" />
  </div>
</template>

<style scoped>
.audience {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 28px;
}

.audience a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 8px 20px;
  border: 2px solid var(--line);
  border-radius: 999px;
  font-weight: 700;
}

.audience a[aria-current] {
  border-color: var(--color-ink);
  background: var(--color-ink);
  color: #fff;
}

.dark .audience a[aria-current] {
  border-color: var(--text);
  background: var(--text);
  color: var(--color-ink);
}

#plan {
  scroll-margin-top: var(--header-height);
}

.overview table {
  width: 100%;
  margin-top: 28px;
  border-collapse: collapse;
  text-align: left;
}

.overview th,
.overview td {
  padding: 14px 24px 14px 0;
  border-bottom: 2px solid var(--line);
  vertical-align: baseline;
}

.overview thead th {
  color: var(--muted);
  font-size: 15px;
}

.overview tbody th {
  font-size: 19px;
}

.later {
  display: none;
}

.money {
  padding-top: 0;
}

.money .hf-title {
  max-width: none;
}

.money ul {
  display: grid;
  gap: 14px;
  max-width: 70ch;
  margin-top: 24px;
  padding-left: 1.2em;
  list-style: disc;
  font-size: 18px;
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
  .overview thead {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .overview tbody tr {
    display: grid;
    padding: 14px 0;
    border-bottom: 2px solid var(--line);
  }

  .overview tbody th,
  .overview td {
    padding: 2px 0;
    border: 0;
  }

  .overview .none {
    display: none;
  }

  .later {
    display: inline;
    color: var(--muted);
  }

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
