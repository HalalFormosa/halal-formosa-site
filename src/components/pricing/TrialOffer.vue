<script setup lang="ts">
import { computed } from "vue";
import { TRIAL_LINKS, type Audience } from "@/data/plans";
import { getMessage, t } from "@/i18n";

type Limit = { label: string; value: string };

const props = defineProps<{ model: Exclude<Audience, "customer" | "business"> }>();

const path = computed(() => `pricingPage.models.${props.model}`);
const limits = computed(() => getMessage<Limit[]>(`${path.value}.limits`, []));
/** Larger vendors cannot sign up yet. */
const link = computed(() => (props.model === "vendor" ? undefined : TRIAL_LINKS[props.model]));
</script>

<template>
  <section class="hf-section offer">
    <div>
      <h2 class="status">{{ t(`${path}.status`) }}</h2>
      <h3>{{ t("pricingPage.later") }}</h3>
      <p>{{ t(`${path}.later`) }}</p>
      <a v-if="link" :href="link" target="_blank" rel="noopener" class="hf-button">{{ t(`${path}.cta`) }}</a>
      <RouterLink v-else to="/contact" class="hf-button">{{ t(`${path}.cta`) }}</RouterLink>
    </div>

    <div class="limits">
      <h3>{{ t(link ? "pricingPage.limits" : "pricingPage.limitsNow") }}</h3>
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

.status {
  margin-bottom: 24px;
  font-family: var(--font-display);
  font-size: clamp(42px, 5vw, 64px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
}

h3 {
  font-size: 21px;
  font-weight: 900;
}

.offer p {
  max-width: 46ch;
  margin-top: 8px;
  font-size: 18px;
}

.hf-button {
  margin-top: 24px;
}

.limits {
  padding: clamp(20px, 2.4vw, 32px);
  border: 2px solid var(--line);
  border-radius: 16px;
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
