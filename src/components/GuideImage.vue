<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { HOME_GUIDE_IMAGES, WIDE_GUIDE_IMAGES } from "@/data/homeGuides";
import { sizedImage } from "@/lib/guides";
import type { GuideLink } from "@/lib/siteData";

// `wide` is for the top of an article.
// `whole` keeps the picture uncropped, for posters whose text has to be readable.
const props = defineProps<{ guide: GuideLink; sizes: string; eager?: boolean; whole?: boolean; wide?: boolean; alt?: string }>();

const WIDTHS = [480, 800, 1280];

const step = ref<"small" | "original" | "none">("small");
watch(() => props.guide.slug, () => { step.value = "small"; });

const local = computed(() =>
  props.whole ? undefined : (props.wide ? WIDE_GUIDE_IMAGES : HOME_GUIDE_IMAGES)[props.guide.slug]
);
const original = computed(() => props.guide.header_image);

const src = computed(() => {
  if (step.value === "none") return null;
  if (step.value === "original" || !original.value) return original.value ?? local.value ?? null;
  return local.value ?? sizedImage(original.value, 800);
});

const srcset = computed(() => {
  const url = original.value;
  if (step.value !== "small" || local.value || !url || sizedImage(url, 1) === url) return undefined;
  return WIDTHS.map((w) => `${sizedImage(url, w)} ${w}w`).join(", ");
});

// If the smaller copy cannot be made, use the original; if that is gone too, show plain colour.
const onError = () => {
  step.value = step.value === "small" && src.value !== original.value ? "original" : "none";
};
</script>

<template>
  <img
    v-if="src"
    :key="step"
    class="guide-image"
    :class="{ whole }"
    :src="src"
    :srcset="srcset"
    :sizes="srcset ? sizes : undefined"
    :alt="alt ?? ''"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
    @error="onError"
  />
  <span v-else-if="!whole" class="guide-image" aria-hidden="true" />
</template>

<style scoped>
.guide-image {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 14px;
  background: var(--color-carton);
  object-fit: cover;
}

.whole {
  width: auto;
  max-width: 100%;
  height: auto;
  object-fit: contain;
}
</style>
