<script setup lang="ts">
import { ref } from "vue";
import { Check, Copy } from "lucide-vue-next";

const props = defineProps<{ code: string }>();

const copied = ref(false);
async function copy() {
  try {
    await navigator.clipboard.writeText(props.code);
  } catch {
    return; // no clipboard access: the text can still be selected by hand
  }
  copied.value = true;
  setTimeout(() => (copied.value = false), 2000);
}
</script>

<template>
  <div class="snippet">
    <button type="button" class="copy" :title="copied ? 'Copied' : 'Copy'" :aria-label="copied ? 'Copied' : 'Copy code'" @click="copy">
      <component :is="copied ? Check : Copy" :size="18" aria-hidden="true" />
    </button>
    <pre tabindex="0"><code>{{ code }}</code></pre>
  </div>
</template>

<style scoped>
.snippet { position: relative; margin-bottom: 12px; }
.copy {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 2px solid var(--line);
  border-radius: 10px;
  background: var(--card);
}
pre {
  /* Long addresses wrap instead of scrolling sideways. Copy still gives the original text. */
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  /* The first line stays clear of the Copy button. */
  padding: 48px 20px 16px;
  border: 2px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  font-size: 14px;
  line-height: 1.6;
}
</style>
