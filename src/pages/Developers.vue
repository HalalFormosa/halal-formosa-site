<script setup lang="ts">
import { t } from "@/i18n";
import { apiDocs } from "@/data/apiDocs";

const sections = apiDocs(
  `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/partner_lookup`,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <h1 class="hf-h1">{{ t("developersPage.title") }}</h1>
      <p class="hf-sub">{{ t("developersPage.subtitle") }}</p>
      <p class="request">
        {{ t("developersPage.noKey") }}
        <a href="mailto:support@halalformosa.com?subject=API%20key%20request" class="hf-link">{{ t("developersPage.contact") }}</a>
      </p>
    </section>

    <article class="hf-section body" lang="en">
      <section v-for="s in sections" :key="s.id" :id="s.id">
        <h2>{{ s.title }}</h2>
        <p v-for="line in s.text" :key="line">{{ line }}</p>
        <pre v-if="s.code" tabindex="0"><code>{{ s.code }}</code></pre>
        <ul v-if="s.list">
          <li v-for="line in s.list" :key="line">{{ line }}</li>
        </ul>
      </section>
    </article>
  </div>
</template>

<style scoped>
.request { margin-top: 12px; }
.body { max-width: 860px; margin-inline: auto; padding-inline: 20px; }
article section + section { margin-top: 40px; }
h2 { margin-bottom: 12px; font-size: 27px; font-weight: 900; line-height: 1.15; }
article p, li { max-width: 68ch; line-height: 1.6; margin-bottom: 8px; }
ul { list-style: disc; padding-left: 22px; }
pre {
  overflow-x: auto;
  margin-bottom: 12px;
  padding: 16px 20px;
  border: 2px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  font-size: 14px;
  line-height: 1.6;
}
</style>
