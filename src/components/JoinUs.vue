<script setup lang="ts">
import { getMessage, t } from "@/i18n";

// Free sign-ups in the web app. Limits in the wording come from the app's own database rules.
const APP = "https://app.halalformosa.com";
const PLANS = [
  { key: "community", href: `${APP}/communities/apply` },
  { key: "event", href: `${APP}/communities/apply` },
  { key: "seller", href: `${APP}/merchant/register` },
];

const features = (key: string) => getMessage<string[]>(`join.plans.${key}.features`, []);
</script>

<template>
  <section id="join" class="hf-section">
    <h2 class="hf-title">{{ t("join.title") }}</h2>
    <p class="hf-sub">{{ t("join.trial") }}</p>

    <ul class="plans">
      <li v-for="plan in PLANS" :key="plan.key">
        <h3>{{ t(`join.plans.${plan.key}.title`) }}</h3>
        <p class="price">{{ t("join.free") }}</p>
        <p>{{ t(`join.plans.${plan.key}.text`) }}</p>
        <ul>
          <li v-for="feature in features(plan.key)" :key="feature">{{ feature }}</li>
        </ul>
        <a :href="plan.href" target="_blank" rel="noopener" class="hf-button">{{ t(`join.plans.${plan.key}.cta`) }}</a>
        <p class="note">{{ t(`join.plans.${plan.key}.note`) }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.hf-title {
  max-width: 24ch;
}

.plans {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 32px;
  border: 2px solid var(--line);
  border-radius: 16px;
}

/* Rows line up across the three columns whatever the length of the text. */
.plans > li {
  display: grid;
  grid-row: span 6;
  grid-template-rows: subgrid;
  row-gap: 0;
  padding: clamp(22px, 2.4vw, 36px);
}

.plans > li + li {
  border-left: 2px solid var(--line);
}

h3 {
  font-size: 23px;
  font-weight: 900;
  line-height: 1.2;
}

.price {
  margin: 10px 0 8px;
  font-family: var(--font-display);
  font-size: clamp(34px, 3.4vw, 46px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
}

.plans ul {
  margin-top: 18px;
}

.plans ul li {
  padding: 5px 0;
}

.hf-button {
  justify-self: start;
  align-self: start;
  margin-top: 20px;
}

.note {
  margin-top: 18px;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.5;
}

@media (max-width: 860px) {
  .plans {
    grid-template-columns: minmax(0, 1fr);
  }

  .plans > li + li {
    border-top: 2px solid var(--line);
    border-left: 0;
  }
}
</style>
