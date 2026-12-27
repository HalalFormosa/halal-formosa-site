<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import productsShot from "@/assets/home/app-products.webp";
import PhoneShot from "@/components/home/PhoneShot.vue";
import { formatNumber, t, tp } from "@/i18n";
import { fetchVerdictTotals } from "@/lib/siteData";
import { reviewShare, verdictTotal, type VerdictTotals } from "@/lib/verdicts";

const totals = ref<VerdictTotals | null>(null);
const failed = ref(false);
// On a slow connection, show the plain title instead of leaving a gap.
const slow = ref(false);

const waiting = computed(() => !totals.value && !failed.value && !slow.value);

const title = computed(() => {
  if (totals.value) {
    return tp("home.verdicts.title", {
      total: formatNumber(verdictTotal(totals.value)),
      share: reviewShare(totals.value),
    });
  }
  // Hidden while waiting; it only holds the space so the page does not jump.
  if (waiting.value) return tp("home.verdicts.title", { total: "0,000", share: "00" });
  return t("home.verdicts.titleFallback");
});

const rows = computed(() => {
  const current = totals.value;
  if (!current) return [];
  const all = verdictTotal(current);
  return [
    { key: "halal", count: current.halal },
    { key: "friendly", count: current.muslimFriendly },
    { key: "syubhah", count: current.syubhah },
    { key: "haram", count: current.haram },
  ].map((row) => ({ ...row, share: Math.round((row.count / all) * 100) }));
});

onMounted(async () => {
  window.setTimeout(() => { slow.value = true; }, 3000);
  try {
    const result = await fetchVerdictTotals();
    if (verdictTotal(result) > 0) totals.value = result;
    else failed.value = true;
  } catch (error) {
    console.error("Could not load product totals:", error);
    failed.value = true;
  }
});
</script>

<template>
  <section id="stats" class="hf-section totals">
    <div class="text">
      <h2 class="hf-title" :class="{ waiting }">{{ title }}</h2>

      <ul v-if="!failed" class="stack">
        <li v-for="row in rows" :key="row.key" :class="row.key" :style="{ flexGrow: row.count }">
          <b>{{ formatNumber(row.count) }}</b>
          <span>
            {{ t(`home.verdicts.${row.key}`) }}
            <small>{{ row.share }}%</small>
          </span>
        </li>
      </ul>

      <RouterLink to="/analytics/products" class="hf-link">{{ t("home.verdicts.link") }}</RouterLink>
    </div>

    <PhoneShot class="shot" :src="productsShot" :alt="t('home.verdicts.shotAlt')" :width="640" :height="1047" />
  </section>
</template>

<style scoped>
.totals {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 360px);
  gap: clamp(32px, 7vw, 110px);
  align-items: end;
  justify-content: space-between;
  padding-bottom: 0;
}

.text {
  align-self: center;
  padding-bottom: clamp(40px, 5vw, 72px);
}

.waiting {
  visibility: hidden;
}

/* One bar cut into verdicts; each block is as tall as its share. */
.stack {
  display: flex;
  flex-direction: column;
  gap: 4px;
  height: 440px;
  margin: 32px 0 18px;
}

.stack li {
  display: flex;
  flex: 1 0 58px;
  align-items: center;
  gap: 20px;
  padding: 6px 22px;
  color: var(--color-ink);
}

.stack li:first-child {
  border-radius: 14px 14px 0 0;
}

.stack li:last-child {
  border-radius: 0 0 14px 14px;
}

.stack b {
  min-width: 3.1em;
  font-family: var(--font-display);
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.02em;
}

.stack span {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.25;
}

.stack small {
  display: block;
  font-size: 15px;
  font-weight: 600;
}

.halal { background: var(--color-halal); }
.friendly { background: var(--color-friendly); }
.syubhah { background: var(--color-syubhah); }
.haram { background: var(--color-haram); }

@media (max-width: 860px) {
  .totals {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .stack li {
    padding-inline: 16px;
    gap: 14px;
  }

  .shot {
    width: min(300px, 82%);
    margin-inline: auto;
  }
}
</style>
