<script setup lang="ts">
import { computed } from "vue";
import PlanTable from "@/components/PlanTable.vue";
import { BUSINESS_PLANS, BUSINESS_SELLING_ROWS, SELLER_PLANS, SELLER_ROWS } from "@/data/plans";
import { getMessage, t } from "@/i18n";

type Payment = { title: string; text: string; fee: string };

/** The marketplace plans for 2027. They have no prices yet and cannot be bought. */
const props = defineProps<{ model: "business" | "seller" }>();

const plans = computed(() =>
  props.model === "business"
    ? BUSINESS_PLANS.map(({ key }) => ({ title: t(`pricing.business.plans.${key}.title`) }))
    : SELLER_PLANS.map((key) => ({
        title: t(`pricingPage.planned.plans.${key}.title`),
        note: t(`pricingPage.planned.plans.${key}.text`),
      }))
);
const rows = computed(() => (props.model === "business" ? BUSINESS_SELLING_ROWS : SELLER_ROWS));
const payments = computed(() => getMessage<Payment[]>("pricingPage.planned.payments.options", []));
const other = computed(() => (props.model === "business" ? "seller" : "business"));
</script>

<template>
  <section class="hf-section planned">
    <h2 class="hf-title">{{ t(`pricingPage.planned.${model}.title`) }}</h2>
    <p class="hf-sub">{{ t(`pricingPage.planned.${model}.text`) }}</p>
    <PlanTable :label="t(`pricingPage.planned.${model}.title`)" :plans="plans" :rows="rows" labels="pricingPage.plannedRows" :highlight="2" />
    <p class="billing">{{ t("pricingPage.planned.billing") }}</p>

    <h3>{{ t("pricingPage.planned.payments.title") }}</h3>
    <ul>
      <li v-for="payment in payments" :key="payment.title">
        <h4>{{ payment.title }}</h4>
        <p>{{ payment.text }}</p>
        <p class="fee">{{ t("pricingPage.planned.payments.fee") }} <b>{{ payment.fee }}</b></p>
      </li>
    </ul>
    <p class="other">
      {{ t(`pricingPage.planned.${model}.other`) }}
      <RouterLink :to="{ path: '/pricing', query: { for: other } }" class="hf-link">{{ t(`pricingPage.planned.${model}.link`) }}</RouterLink>
    </p>
  </section>
</template>

<style scoped>
.planned {
  padding-top: 0;
}

.hf-sub {
  margin-bottom: 28px;
}

.billing {
  max-width: 70ch;
  margin-top: 24px;
}

h3 {
  margin-top: 48px;
  font-size: 25px;
  font-weight: 900;
}

ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 16px;
}

li {
  display: flex;
  flex-direction: column;
  padding: clamp(20px, 2.4vw, 32px);
  border: 2px solid var(--line);
  border-radius: 16px;
}

h4 {
  font-size: 21px;
  font-weight: 900;
}

li p:not(.fee) {
  max-width: 52ch;
  margin: 8px 0 20px;
  font-size: 18px;
}

.fee {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 20px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 2px solid var(--line);
}

.other {
  margin-top: 28px;
}

.other .hf-link {
  display: flex;
  width: fit-content;
}

@media (max-width: 760px) {
  ul {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
