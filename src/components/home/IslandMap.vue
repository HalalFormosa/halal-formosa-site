<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { TAIWAN_OUTLINE } from "@/data/taiwanOutline";
import { formatNumber, t, tp } from "@/i18n";
import { MAP_VIEWBOX, PLACE_GROUPS, summarisePlaces, type PlaceGroup, type PlaceSummary } from "@/lib/placeMap";
import { fetchPlaceRows } from "@/lib/siteData";

type Filter = "all" | PlaceGroup;

const summary = ref<PlaceSummary | null>(null);
const failed = ref(false);
const active = ref<Filter>("all");
const section = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

const viewBox = `${MAP_VIEWBOX.x} ${MAP_VIEWBOX.y} ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`;

const title = computed(() =>
  summary.value
    ? tp("home.places.title", { total: formatNumber(summary.value.total) })
    : t("home.places.titleFallback")
);

const filters = computed<Array<{ key: Filter; count: number | null }>>(() => [
  { key: "all", count: summary.value?.total ?? null },
  ...PLACE_GROUPS.map((key) => ({ key, count: summary.value?.counts[key] ?? null })),
]);

const layers = computed(() =>
  Object.entries(summary.value?.dots ?? {})
    .filter(([, path]) => path)
    .map(([key, path]) => ({ key, path }))
);

const load = async () => {
  try {
    const result = summarisePlaces(await fetchPlaceRows());
    if (result.total > 0) summary.value = result;
    else failed.value = true;
  } catch (error) {
    console.error("Could not load places:", error);
    failed.value = true;
  }
};

// The list of places is only needed once someone scrolls near the map.
onMounted(() => {
  if (!section.value || !("IntersectionObserver" in window)) {
    void load();
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer?.disconnect();
      void load();
    },
    { rootMargin: "800px" }
  );
  observer.observe(section.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <section id="places" ref="section" class="hf-section places">
    <svg :viewBox="viewBox" role="img" :aria-label="t('home.places.mapAlt')">
      <path class="land" :d="TAIWAN_OUTLINE" />
      <path
        v-for="layer in layers"
        :key="layer.key"
        class="dots"
        :class="{ off: active !== 'all' && active !== layer.key }"
        :d="layer.path"
      />
    </svg>

    <div>
      <h2 class="hf-title">{{ title }}</h2>

      <div v-if="!failed" class="filters" role="group" :aria-label="t('home.places.filterLabel')">
        <button
          v-for="filter in filters"
          :key="filter.key"
          type="button"
          :aria-pressed="active === filter.key"
          @click="active = filter.key"
        >
          <span>{{ t(`home.places.${filter.key}`) }}</span>
          <b>{{ filter.count === null ? "\u00a0" : formatNumber(filter.count) }}</b>
        </button>
      </div>

      <p v-if="!failed && summary?.undrawn !== 0" class="note" :class="{ waiting: !summary }">
        {{ tp("home.places.undrawn", { count: summary?.undrawn ?? 0 }) }}
      </p>

      <RouterLink to="/analytics/locations" class="hf-link">{{ t("home.places.link") }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.places {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
  gap: clamp(28px, 6vw, 96px);
  align-items: center;
  background: var(--color-logo);
  color: var(--color-ink);
}

.places :focus-visible {
  outline-color: var(--color-ink);
}

svg {
  width: 100%;
  height: auto;
  max-height: 640px;
}

.land {
  fill: #fff;
}

.dots {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 3.4;
  stroke-linecap: round;
  stroke-opacity: 0.72;
  animation: arrive 0.6s both;
  transition: stroke-opacity 0.25s;
}

.dots.off {
  stroke-opacity: 0.07;
}

@keyframes arrive {
  from { opacity: 0; }
}

.filters {
  display: grid;
  margin: 28px 0 14px;
  border-top: 2px solid;
}

.filters button {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  min-height: 54px;
  padding: 10px 4px;
  border-bottom: 2px solid var(--color-ink);
  font-size: 18px;
  font-weight: 700;
  text-align: left;
}

.filters button:hover {
  background: rgb(27 21 18 / 0.1);
}

.filters button[aria-pressed="true"] {
  padding-inline: 16px;
  background: var(--color-ink);
  color: #fff;
}

.filters b {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 900;
}

.waiting {
  visibility: hidden;
}

.note {
  max-width: 46ch;
  margin-bottom: 6px;
}

@media (max-width: 860px) {
  .places {
    grid-template-columns: minmax(0, 1fr);
  }

  svg {
    max-height: 420px;
  }

  /* On a phone the title introduces the map, then the filter sits right under it. */
  .places > div {
    display: contents;
  }

  .hf-title {
    order: -1;
  }

  .filters,
  .note {
    margin: 0;
  }
}
</style>
