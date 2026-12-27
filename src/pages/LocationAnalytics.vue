<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { formatNumber, t, tp } from "@/i18n";
import { countTypes, type GroupCount, type PlaceGroup } from "@/lib/placeMap";
import { fetchPlaceRows } from "@/lib/siteData";

const groups = ref<GroupCount[]>([]);
const failed = ref(false);

const total = computed(() => groups.value.reduce((sum, group) => sum + group.count, 0));
const largest = computed(() => Math.max(1, ...groups.value.flatMap((g) => g.types.map((type) => type.count))));

const groupName = (key: PlaceGroup) => t(key === "other" ? "locationAnalytics.other" : `home.places.${key}`);

// A type added in the app shows under its own name until it is translated here.
const typeName = (name: string) => {
  const path = `locationAnalytics.types.${name}`;
  const text = t(path);
  return text === path ? name || t("locationAnalytics.other") : text;
};

const load = async () => {
  failed.value = false;
  try {
    const result = countTypes(await fetchPlaceRows());
    if (!result.length) throw new Error("No places counted");
    groups.value = result;
  } catch (error) {
    console.error("Could not load place totals:", error);
    failed.value = true;
  }
};

onMounted(load);
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <RouterLink to="/#places" class="hf-link">{{ t("common.back") }}</RouterLink>
      <h1 class="hf-h1">{{ t("locationAnalytics.title") }}</h1>
      <p class="hf-sub">
        {{ total ? tp("locationAnalytics.subtitle", { total: formatNumber(total) }) : t("locationAnalytics.subtitleFallback") }}
      </p>
    </section>

    <section class="hf-section">
      <div v-if="failed" class="message" role="status">
        <p>{{ t("analytics.error") }}</p>
        <button type="button" class="hf-button" @click="load">{{ t("analytics.retry") }}</button>
      </div>

      <div v-else class="groups" :class="{ waiting: !total }">
        <section v-for="group in groups" :key="group.key">
          <h2>{{ groupName(group.key) }} <b>{{ formatNumber(group.count) }}</b></h2>
          <ul>
            <li v-for="type in group.types" :key="type.name">
              <span>{{ typeName(type.name) }}</span>
              <i aria-hidden="true"><s :style="{ width: `${(type.count / largest) * 100}%` }" /></i>
              <b>{{ formatNumber(type.count) }}</b>
            </li>
          </ul>
        </section>
      </div>

      <a href="https://app.halalformosa.com/explore" target="_blank" rel="noopener" class="hf-button all">{{ t("locationAnalytics.seeAll") }}</a>
    </section>
  </div>
</template>

<style scoped>
.hf-h1 {
  margin-top: 8px;
}

.waiting {
  min-height: 900px;
}

.groups section {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 8px 40px;
  padding: 26px 0;
  border-bottom: 2px solid var(--line);
}

.groups section:first-child {
  padding-top: 0;
}

h2 {
  font-size: 23px;
  font-weight: 900;
  line-height: 1.2;
}

h2 b {
  display: block;
  margin-top: 4px;
  font-size: 40px;
  line-height: 1;
  letter-spacing: -0.02em;
}

li {
  display: grid;
  grid-template-columns: minmax(0, 270px) minmax(0, 1fr) 3.2em;
  gap: 4px 18px;
  align-items: center;
  padding: 7px 0;
  font-size: 17px;
  line-height: 1.3;
}

li b {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

s {
  display: block;
  min-width: 3px;
  height: 18px;
  border-radius: 0 4px 4px 0;
  background: var(--color-logo);
}

.all {
  margin-top: 32px;
}

.message {
  font-size: 18px;
}

.message button {
  margin-top: 16px;
}

@media (max-width: 860px) {
  .groups section {
    grid-template-columns: minmax(0, 1fr);
  }

  h2 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }

  h2 b {
    margin: 0;
    font-size: 30px;
  }
}

@media (max-width: 600px) {
  li {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  li i {
    grid-row: 2;
    grid-column: 1 / -1;
  }

  s {
    height: 12px;
  }
}
</style>
