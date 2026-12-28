<script setup lang="ts">
import { Check } from "lucide-vue-next";
import type { PlanCell, PlanRow } from "@/data/plans";
import { t } from "@/i18n";

type Plan = { title: string; price?: string; period?: string; note?: string; badge?: string };

/** The explicit roles keep this a table for screen readers although it is laid out as a grid. */
const props = defineProps<{
  label: string;
  plans: Plan[];
  rows: PlanRow[];
  /** Where the row labels are, for example "pricingPage.rows". */
  labels: string;
  /** Number of the plan to stand out, counted from 0. */
  highlight: number;
}>();

const rowText = (key: string, part: "label" | "hint") => {
  const path = `${props.labels}.${key}.${part}`;
  const text = t(path);
  if (text !== path) return text;
  return part === "label" ? t(`${props.labels}.${key}`) : "";
};

const cellText = (cell: PlanCell) => (typeof cell === "string" && !cell.startsWith("NT$") ? t(`pricingPage.cells.${cell}`) : String(cell));
</script>

<template>
  <table role="table" :aria-label="label" :style="{ '--plans': plans.length }">
    <thead role="rowgroup">
      <tr role="row" class="names">
        <td role="cell" class="corner" />
        <th v-for="(plan, i) in plans" :key="plan.title" role="columnheader" scope="col" :class="{ best: i === highlight }">
          {{ plan.title }}
        </th>
      </tr>
      <tr v-if="plans.some((plan) => plan.price || plan.note)" role="row" class="prices">
        <td role="cell" class="corner" />
        <td v-for="(plan, i) in plans" :key="plan.title" role="cell" :class="{ best: i === highlight }">
          <b v-if="plan.price">{{ plan.price }}</b><span v-if="plan.period">/{{ plan.period }}</span>
          <small v-if="plan.note">{{ plan.note }}</small>
          <em v-if="plan.badge">{{ plan.badge }}</em>
        </td>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr v-for="row in rows" :key="row.key" role="row">
        <th role="rowheader" scope="row">
          {{ rowText(row.key, "label") }}
          <small v-if="rowText(row.key, 'hint')">{{ rowText(row.key, "hint") }}</small>
        </th>
        <td v-for="(cell, i) in row.cells" :key="i" role="cell" :class="{ best: i === highlight }">
          <template v-if="cell === true">
            <Check :size="24" :stroke-width="3" aria-hidden="true" />
            <span class="sr-only">{{ t("pricingPage.included") }}</span>
          </template>
          <template v-else-if="cell === false">
            <span class="none" aria-hidden="true">–</span>
            <span class="sr-only">{{ t("pricingPage.notIncluded") }}</span>
          </template>
          <template v-else>{{ cellText(cell) }}</template>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table {
  display: block;
}

thead,
tbody {
  display: contents;
}

tr {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) repeat(var(--plans), minmax(0, 1fr));
  border-bottom: 1px solid color-mix(in srgb, var(--line) 28%, transparent);
}

tbody tr:last-child {
  border-bottom: 0;
}

th {
  text-align: left;
}

/* The plan names stay in view while the rows scroll. */
.names {
  position: sticky;
  z-index: 1;
  top: var(--header-height);
  border-bottom: 0;
  background: var(--page);
  font-family: var(--font-display);
  font-size: 22px;
}

.names th {
  font-weight: 900;
  text-wrap: balance;
}

.names th,
.prices td {
  padding: 14px 20px;
}

.names th.best {
  border-radius: 14px 14px 0 0;
}

.prices {
  border-bottom: 2px solid var(--line);
}

.prices td {
  padding-top: 0;
  padding-bottom: 20px;
}

.prices b {
  font-family: var(--font-display);
  font-size: clamp(26px, 3vw, 38px);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

small {
  display: block;
  margin-top: 6px;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.4;
}

em {
  display: inline-block;
  margin-top: 10px;
  padding: 3px 12px;
  border-radius: 999px;
  background: var(--color-logo);
  color: var(--color-ink);
  font-size: 14px;
  font-style: normal;
  font-weight: 700;
}

tbody th {
  padding: 16px 24px 16px 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
}

tbody small {
  max-width: 60ch;
  color: var(--muted);
}

tbody td {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  font-size: 18px;
  font-weight: 700;
}

.none {
  color: var(--muted);
}

.best {
  background: var(--soft);
}

.dark .best {
  background: var(--card);
}

@media (max-width: 760px) {
  /* The label takes a line of its own above the plan columns. */
  tr {
    grid-template-columns: repeat(var(--plans), minmax(0, 1fr));
  }

  .corner {
    display: none;
  }

  tbody th {
    grid-column: 1 / -1;
    padding: 14px 0 8px;
  }

  .names {
    font-size: 19px;
  }

  .names th,
  .prices td {
    padding-inline: 12px;
  }

  .prices b {
    display: block;
    font-size: 23px;
  }

  .prices small {
    font-size: 14px;
  }

  tbody td {
    padding: 8px 12px 14px;
    font-size: 17px;
  }
}

/* Three business plans side by side on a small phone. */
@media (max-width: 420px) {
  .names {
    font-size: 17px;
  }

  .names th,
  .prices td,
  tbody td {
    padding-inline: 8px;
  }

  .prices b {
    font-size: 18px;
  }
}
</style>
