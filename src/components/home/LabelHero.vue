<script setup lang="ts">
import { computed, ref } from "vue";
import { getMessage, t } from "@/i18n";
import StoreBadges from "@/components/home/StoreBadges.vue";

// The ingredient list of a strawberry soy milk, as scanned in the app. The label
// itself stays Chinese in both languages: reading it is what the app is for.
const INGREDIENTS = [
  "水",
  "非基因改造黃豆",
  "蔗糖",
  "乳糖",
  "食鹽",
  "羧甲基纖維素鈉",
  "香料",
  "脂肪酸甘油酯",
];
const DOUBTFUL = "脂肪酸甘油酯";

const meanings = computed(() => getMessage<string[]>("home.hero.ingredients", []));

// Changing the key rebuilds the list, which plays the scan again.
const scanCount = ref(0);
</script>

<template>
  <section id="scan" class="hero">
    <div class="intro">
      <h1>{{ t("home.hero.title") }}</h1>
      <p class="sub">{{ t("home.hero.sub") }}</p>
      <StoreBadges class="stores" />
    </div>

    <div class="demo">
      <div class="label">
        <p class="row" lang="zh-Hant"><b>品名</b><span>蜜豆奶（草莓口味）</span></p>

        <div :key="scanCount" class="ingredients">
          <p
            v-for="(name, index) in INGREDIENTS"
            :key="name"
            class="ingredient"
            :class="{ doubtful: name === DOUBTFUL }"
            :style="{ '--n': index }"
          >
            <b lang="zh-Hant">{{ name }}</b>
            <span>{{ meanings[index] }}</span>
          </p>
          <i class="scan-line" aria-hidden="true" />
        </div>

        <p class="row" lang="zh-Hant"><b>內容量</b><span>250 毫升</span></p>

        <div class="label-foot">
          <button type="button" class="hf-link" @click="scanCount += 1">{{ t("home.hero.again") }}</button>
          <span class="barcode" aria-hidden="true" />
        </div>
      </div>

      <div :key="scanCount" class="verdict">
        <strong>{{ t("home.hero.verdict") }}</strong>
        <p>{{ t("home.hero.result") }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
  gap: clamp(28px, 4.5vw, 72px);
  align-items: center;
  padding: clamp(20px, 3vw, 44px) max(20px, calc((100vw - 1240px) / 2)) clamp(44px, 5.5vw, 80px);
  background: var(--ground);
}

h1 {
  font-size: clamp(38px, 6.4vw, 88px);
  font-weight: 900;
  line-height: 0.98;
  letter-spacing: -0.035em;
}

html[lang="zh-tw"] h1 {
  font-size: clamp(36px, 5.2vw, 72px);
  line-height: 1.15;
  letter-spacing: 0;
}

.sub {
  max-width: 34ch;
  margin: 22px 0 28px;
  font-size: clamp(17px, 1.5vw, 20px);
  line-height: 1.5;
}

.label {
  padding: clamp(16px, 2.2vw, 30px);
  border-radius: 6px;
  background: var(--card);
  box-shadow: 0 2px 0 rgb(0 0 0 / 0.18), 0 24px 40px -18px rgb(90 20 20 / 0.45);
  font-family: var(--font-label);
}

.row {
  display: flex;
  gap: 16px;
  font-size: clamp(15px, 1.3vw, 18px);
  font-weight: 700;
}

.ingredients {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin: 12px 0;
  padding: 16px 0;
  overflow: hidden;
  border-block: 2px solid currentColor;
}

.ingredient b {
  display: block;
  font-size: clamp(19px, 2vw, 29px);
  font-weight: 900;
  line-height: 1.15;
}

.ingredient span {
  display: block;
  margin-top: 3px;
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  animation: appear 0.4s both;
  animation-delay: calc(var(--n) * 0.22s + 0.3s);
}

.doubtful {
  margin: -6px 0;
  padding: 6px 10px;
  border-radius: 4px;
  color: var(--color-ink);
  animation: mark 0.3s 1.9s both;
}

.scan-line {
  position: absolute;
  inset: 0 0 auto;
  top: 100%;
  height: 4px;
  background: var(--color-logo);
  animation: scan 2.2s linear both;
}

.label-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 8px;
  font-family: var(--font-sans);
}

.barcode {
  width: 126px;
  height: 40px;
  background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 4px, currentColor 4px 5px, transparent 5px 9px, currentColor 9px 12px, transparent 12px 14px);
}

.verdict {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 4px 18px;
  align-items: center;
  margin-top: 16px;
  padding: 16px 20px;
  border-radius: 12px;
  background: var(--color-syubhah);
  color: var(--color-ink);
  line-height: 1.4;
  animation: appear 0.35s 2.1s both;
}

.verdict strong {
  font-family: var(--font-display);
  font-size: 27px;
  font-weight: 900;
}

@keyframes appear {
  from { opacity: 0; }
}

@keyframes mark {
  from { background: transparent; color: inherit; }
  to { background: var(--color-syubhah); }
}

@keyframes scan {
  from { top: 0; }
  to { top: 100%; }
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    padding-top: 12px;
  }

  /* The label comes before the store badges, so it is on the first screen. */
  .intro {
    display: contents;
  }

  .sub {
    margin: 0;
    font-size: 17px;
    line-height: 1.4;
  }

  .stores {
    order: 3;
  }

  .label {
    padding: 14px;
  }

  .ingredients {
    gap: 9px 12px;
    margin: 8px 0;
    padding: 12px 0;
  }

  .label-foot {
    margin-top: 2px;
  }

  .barcode {
    width: 92px;
    height: 32px;
  }

  .verdict {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 12px;
    padding: 12px 16px;
  }
}
</style>
