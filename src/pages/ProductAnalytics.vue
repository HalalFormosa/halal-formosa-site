<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { formatNumber, t, tp } from "@/i18n";
import { fetchVerdictTotals } from "@/lib/siteData";
import { verdictTotal, type VerdictTotals } from "@/lib/verdicts";

const totals = ref<VerdictTotals | null>(null);
const failed = ref(false);

const total = computed(() => (totals.value ? verdictTotal(totals.value) : 0));
const rows = computed(() => {
  const counts = totals.value;
  if (!counts) return [];
  return [
    { key: "halal", count: counts.halal },
    { key: "friendly", count: counts.muslimFriendly },
    { key: "syubhah", count: counts.syubhah },
    { key: "haram", count: counts.haram },
  ].map((row) => ({ ...row, share: Math.round((row.count / total.value) * 100) }));
});

const load = async () => {
  failed.value = false;
  try {
    const result = await fetchVerdictTotals();
    if (verdictTotal(result) === 0) throw new Error("No products counted");
    totals.value = result;
  } catch (error) {
    console.error("Could not load product totals:", error);
    failed.value = true;
  }
};

onMounted(load);
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <RouterLink to="/#stats" class="hf-link">{{ t("common.back") }}</RouterLink>
      <h1 class="hf-h1">{{ t("analytics.title") }}</h1>
      <p class="hf-sub">
        {{ totals ? tp("analytics.subtitle", { total: formatNumber(total) }) : t("analytics.subtitleFallback") }}
      </p>
    </section>

    <section class="hf-section">
      <div v-if="failed" class="message" role="status">
        <p>{{ t("analytics.error") }}</p>
        <button type="button" class="hf-button" @click="load">{{ t("analytics.retry") }}</button>
      </div>

      <template v-else>
        <!-- The list below says the same in words and numbers. -->
        <div class="bar" aria-hidden="true">
          <span v-for="row in rows" :key="row.key" :class="row.key" :style="{ flexGrow: row.count }" />
        </div>

        <ul :class="{ waiting: !totals }">
          <li v-for="row in rows" :key="row.key">
            <b :class="row.key">{{ formatNumber(row.count) }}</b>
            <div>
              <h2>{{ t(`home.verdicts.${row.key}`) }}</h2>
              <p>{{ t(`analytics.meaning.${row.key}`) }}</p>
            </div>
            <span>{{ tp("analytics.share", { share: row.share }) }}</span>
          </li>
        </ul>
      </template>

      <div class="foot">
        <p>{{ t("analytics.note") }} <RouterLink to="/faq">{{ t("analytics.noteLink") }}</RouterLink></p>
        <a href="https://app.halalformosa.com/search" target="_blank" rel="noopener" class="hf-button">{{ t("analytics.seeAll") }}</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hf-h1 {
  margin-top: 8px;
}

.bar {
  display: flex;
  gap: 3px;
  height: 64px;
  overflow: hidden;
  border-radius: 14px;
  background: var(--soft);
}

.bar span {
  flex-basis: 0;
  min-width: 4px;
}

.bar:has(span) {
  background: none;
}

.waiting {
  min-height: 420px;
}

li {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) auto;
  gap: 8px 28px;
  align-items: center;
  padding: 20px 0;
  border-bottom: 2px solid var(--line);
}

b {
  padding: 14px 18px;
  border-radius: 12px;
  color: var(--color-ink);
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.02em;
}

h2 {
  font-size: 23px;
  font-weight: 900;
}

li p,
li > span {
  font-size: 18px;
}

li > span {
  font-weight: 700;
}

.halal { background: var(--color-halal); }
.friendly { background: var(--color-friendly); }
.syubhah { background: var(--color-syubhah); }
.haram { background: var(--color-haram); }

.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 22px 60px;
  margin-top: 32px;
}

.foot p {
  max-width: 60ch;
  line-height: 1.6;
}

.foot p a {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.message {
  font-size: 18px;
}

.message button {
  margin-top: 16px;
}

@media (max-width: 700px) {
  li {
    grid-template-columns: 104px minmax(0, 1fr);
    align-items: start;
    gap: 4px 16px;
  }

  b {
    grid-row: span 2;
    padding: 12px;
    font-size: 26px;
  }

  li p,
  li > span {
    font-size: 17px;
  }
}
</style>
