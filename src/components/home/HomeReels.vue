<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { SOCIAL_LINKS } from "@/data/social";
import { t } from "@/i18n";
import type { Reel } from "@/lib/reels";
import { fetchReels } from "@/lib/siteData";

const COUNT = 6;

const section = ref<HTMLElement | null>(null);
const dialog = ref<HTMLDialogElement | null>(null);
const reels = ref<Reel[] | null>(null);
const open = ref<Reel | null>(null);
const broken = ref(false);
let observer: IntersectionObserver | null = null;

const load = async () => {
  try {
    reels.value = await fetchReels(COUNT);
  } catch (error) {
    console.error("Could not load reels:", error);
    reels.value = [];
  }
};

// Instagram's picture addresses expire, so a reel without its picture is left out.
const drop = (reel: Reel) => {
  reels.value = reels.value?.filter((other) => other !== reel) ?? null;
};

const play = async (reel: Reel) => {
  broken.value = false;
  open.value = reel;
  await nextTick();
  dialog.value?.showModal();
};

// A click on the dark area around the video lands on the dialog itself.
const closeOutside = (event: MouseEvent) => {
  if (event.target === dialog.value) dialog.value?.close();
};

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
    { rootMargin: "600px" }
  );
  observer.observe(section.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <section id="reels" ref="section" class="hf-section reels">
    <div class="head">
      <h2 class="hf-title">{{ t("home.reels.title") }}</h2>
      <ul class="follow" :aria-label="t('home.reels.follow')">
        <li v-for="link in SOCIAL_LINKS" :key="link.href">
          <a :href="link.href" target="_blank" rel="noopener" class="hf-link">{{ t(link.labelKey) }}</a>
        </li>
      </ul>
    </div>

    <ul v-if="!reels" class="row" aria-hidden="true">
      <li v-for="n in COUNT" :key="n"><span class="picture" /></li>
    </ul>
    <ul v-else-if="reels.length" class="row">
      <li v-for="reel in reels" :key="reel.link">
        <component
          :is="reel.video ? 'button' : 'a'"
          v-bind="reel.video ? { type: 'button' } : { href: reel.link, target: '_blank', rel: 'noopener' }"
          class="tile"
          @click="reel.video && play(reel)"
        >
          <span class="picture">
            <img :src="reel.picture" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" @error="drop(reel)" />
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="24" />
              <path v-if="reel.video" d="M19 14.5v19l15-9.5z" />
              <path v-else class="out" d="M18 30 30 18M20.5 18H30v9.5" />
            </svg>
          </span>
          <span class="sr-only">{{ t(reel.video ? "home.reels.play" : "home.reels.open") }}</span>
          <span class="caption">{{ reel.title }}</span>
        </component>
      </li>
    </ul>

    <dialog ref="dialog" :aria-label="open?.title" @click="closeOutside" @close="open = null">
      <div v-if="open" class="player">
        <video
          v-if="open.video && !broken"
          :src="open.video"
          :poster="open.picture"
          controls
          autoplay
          playsinline
          referrerpolicy="no-referrer"
          @error="broken = true"
        />
        <p v-else role="status">{{ t("home.reels.error") }}</p>
        <div class="actions">
          <a :href="open.link" target="_blank" rel="noopener" class="hf-link">{{ t("home.reels.watch") }}</a>
          <button type="button" class="hf-button" @click="dialog?.close()">{{ t("home.reels.close") }}</button>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.reels {
  background: var(--color-ink);
  color: #fff;
}

.reels :focus-visible {
  outline-color: #fff;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 12px 40px;
}

.follow {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
}

.row {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

/* The hidden "Play video" text is placed against the tile; without this it widens the page on phones. */
.tile {
  position: relative;
  display: block;
  width: 100%;
  text-align: left;
}

.picture {
  position: relative;
  display: block;
  aspect-ratio: 9 / 16;
  overflow: hidden;
  border-radius: 12px;
  background: #3a302b;
}

.picture img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.picture svg {
  position: absolute;
  bottom: 12px;
  left: 12px;
  width: 48px;
  fill: var(--color-ink);
}

.picture circle {
  fill: var(--color-logo);
}

.out {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 3;
}

.tile:hover circle {
  fill: #fff;
}

.caption {
  display: -webkit-box;
  margin-top: 10px;
  overflow: hidden;
  font-weight: 700;
  line-height: 1.35;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

dialog {
  margin: auto;
  overflow: hidden;
  border-radius: 16px;
  background: var(--color-ink);
  color: #fff;
}

dialog::backdrop {
  background: rgb(0 0 0 / 0.8);
}

.player {
  width: min(92vw, calc((100dvh - 120px) * 9 / 16));
}

.player video {
  width: 100%;
  aspect-ratio: 9 / 16;
  background: #000;
}

.player video:focus-visible {
  outline-offset: -3px;
}

.player p {
  padding: 40px 20px 20px;
  font-size: 18px;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 16px;
}

@media (max-width: 960px) {
  .row {
    grid-template-columns: none;
    grid-auto-columns: min(56vw, 210px);
    grid-auto-flow: column;
    margin-inline: -20px;
    padding: 4px 20px 12px;
    overflow-x: auto;
    scroll-padding-inline: 20px;
    scroll-snap-type: x proximity;
  }

  .row li {
    scroll-snap-align: start;
  }
}
</style>
