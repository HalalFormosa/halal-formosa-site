<script setup lang="ts">
import { computed, ref } from "vue";
import PricingCard from '@/components/PricingCard.vue'
import { getMessage, t } from "@/i18n";

type Audience = 'customer' | 'business';

const props = defineProps<{ initialAudience?: Audience }>();
const audience = ref<Audience>(props.initialAudience ?? 'customer');

const freeFeatures = computed(() => getMessage<string[]>("pricing.plans.free.features", []));
const freeDisabledFeatures = computed(() =>
  getMessage<string[]>("pricing.plans.free.disabledFeatures", [])
);
const proFeatures = computed(() => getMessage<string[]>("pricing.plans.proFeatures", []));
// Same order and length as proFeatures: entry i explains proFeatures[i] ("" = no hint).
const proFeatureHints = computed(() => getMessage<string[]>("pricing.plans.proFeatureHints", []));

const subtitle = computed(() =>
  audience.value === 'customer' ? t("pricing.subtitle") : t("pricing.business.subtitle")
);

const bronzeFeatures = computed(() =>
  getMessage<string[]>("pricing.business.plans.bronze.features", [])
);
const bronzeDisabledFeatures = computed(() =>
  getMessage<string[]>("pricing.business.plans.bronze.disabledFeatures", [])
);
const silverFeatures = computed(() =>
  getMessage<string[]>("pricing.business.plans.silver.features", [])
);
const silverDisabledFeatures = computed(() =>
  getMessage<string[]>("pricing.business.plans.silver.disabledFeatures", [])
);
const goldFeatures = computed(() =>
  getMessage<string[]>("pricing.business.plans.gold.features", [])
);
const customFeatures = computed(() =>
  getMessage<string[]>("pricing.business.plans.custom.features", [])
);
</script>

<template>
  <section id="pricing" class="bg-slate-50 py-20">
    <div class="max-w-7xl mx-auto px-6">
      <div class="text-center mb-16">
        <h1 class="text-4xl md:text-5xl font-black mb-4">{{ t("pricing.title") }}</h1>
        <p class="text-slate-600 mb-8">
          {{ subtitle }}
        </p>

        <!-- Audience toggle -->
        <div class="inline-flex bg-white border border-slate-200 rounded-full p-1 shadow-sm">
          <button
            type="button"
            :class="[
              'px-5 min-h-11 rounded-full font-bold transition',
              audience === 'customer' ? 'bg-logo text-ink' : 'text-slate-600 hover:text-slate-900'
            ]"
            @click="audience = 'customer'"
          >
            {{ t("pricing.audience.customer") }}
          </button>
          <button
            type="button"
            :class="[
              'px-5 min-h-11 rounded-full font-bold transition',
              audience === 'business' ? 'bg-logo text-ink' : 'text-slate-600 hover:text-slate-900'
            ]"
            @click="audience = 'business'"
          >
            {{ t("pricing.audience.business") }}
          </button>
        </div>
      </div>

      <!-- Customer plans -->
      <div v-if="audience === 'customer'" class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Free -->
        <PricingCard
          :title="t('pricing.plans.free.title')"
          :subtitle="t('pricing.plans.free.subtitle')"
          price="NT$0"
          :features="freeFeatures"
          :disabled-features="freeDisabledFeatures"
          variant="free"
        />

        <!-- Weekly -->
        <PricingCard
          :title="t('pricing.plans.proWeekly.title')"
          :subtitle="t('pricing.plans.proWeekly.subtitle')"
          price="NT$39"
          :period="t('pricing.periods.week')"
          :features="proFeatures"
          :hints="proFeatureHints"
          variant="weekly"
        />

        <!-- Monthly -->
        <PricingCard
          :title="t('pricing.plans.proMonthly.title')"
          :subtitle="t('pricing.plans.proMonthly.subtitle')"
          price="NT$99"
          :period="t('pricing.periods.month')"
          :features="proFeatures"
          :hints="proFeatureHints"
          variant="monthly"
        />

        <!-- Annual (Best Value) -->
        <PricingCard
          :title="t('pricing.plans.proAnnual.title')"
          :subtitle="t('pricing.plans.proAnnual.subtitle')"
          price="NT$699"
          :period="t('pricing.periods.year')"
          :badge="t('pricing.plans.proAnnual.badge')"
          highlight
          :features="proFeatures"
          :hints="proFeatureHints"
          variant="annual"
        >
          <p class="text-sm text-center mt-4">
            {{ t("pricing.plans.proAnnual.saveText") }}
          </p>
        </PricingCard>
      </div>

      <!-- Business plans -->
      <div v-else class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Bronze -->
        <PricingCard
          :title="t('pricing.business.plans.bronze.title')"
          :subtitle="t('pricing.business.plans.bronze.subtitle')"
          price="NT$490"
          :period="t('pricing.periods.mo')"
          :features="bronzeFeatures"
          :disabled-features="bronzeDisabledFeatures"
          variant="bronze"
        />

        <!-- Silver -->
        <PricingCard
          :title="t('pricing.business.plans.silver.title')"
          :subtitle="t('pricing.business.plans.silver.subtitle')"
          price="NT$990"
          :period="t('pricing.periods.mo')"
          :features="silverFeatures"
          :disabled-features="silverDisabledFeatures"
          variant="silver"
        />

        <!-- Gold (Most Popular) -->
        <PricingCard
          :title="t('pricing.business.plans.gold.title')"
          :subtitle="t('pricing.business.plans.gold.subtitle')"
          price="NT$1,490"
          :period="t('pricing.periods.mo')"
          :badge="t('pricing.business.plans.gold.badge')"
          highlight
          :features="goldFeatures"
          variant="gold"
        />

        <!-- Custom (Contact Us) -->
        <PricingCard
          :title="t('pricing.business.plans.custom.title')"
          :subtitle="t('pricing.business.plans.custom.subtitle')"
          :price="t('pricing.business.plans.custom.price')"
          :features="customFeatures"
          :cta-label="t('pricing.business.plans.custom.cta')"
          cta-href="/contact"
          variant="custom"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
</style>
