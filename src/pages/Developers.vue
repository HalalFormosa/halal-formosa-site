<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Check, Copy } from "lucide-vue-next";
import { t } from "@/i18n";
import { apiDocs } from "@/data/apiDocs";
import ApiPlayground from "@/components/ApiPlayground.vue";

const sections = apiDocs(
  `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/partner_lookup`,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

// The demo is on the web page only, so it is not part of the shared documentation.
sections.splice(sections.findIndex((s) => s.id === "answer"), 0, {
  id: "try",
  title: "Try it (demo)",
  text: ["A demo with one example product. Nothing is sent to our API, and you need no key."],
});

// One example per status, with the meaning taken from the "Status values" section.
const results = (sections.find((s) => s.id === "status")?.list ?? []).map((line) => {
  const [status = "", meaning = ""] = line.split(": ");
  return { status, meaning, key: status === "Muslim-friendly" ? "friendly" : status.toLowerCase() };
});

// The answer for each status: the documented example with another product in it.
const example = JSON.parse(sections.find((s) => s.id === "answer")?.code ?? "{}");
const products: Record<string, [name: string, ingredients: string, description: string, note?: string]> = {
  Halal: ["Example Date Bar", "Dates, almonds", "Halal certified by JAKIM", "Halal logo on the pack. Not certified by Halal Formosa."],
  "Muslim-friendly": [example.name, example.ingredients, example.description],
  Syubhah: ["Example Cream Wafer", "Wheat flour, sugar, emulsifier (E471), salt", "Syubhah ingredients found. Unclear emulsifier."],
  Haram: ["Example Pork Cracker", "Wheat flour, pork lard, salt", "Haram ingredients found."],
};
const answers = Object.fromEntries(
  Object.entries(products).map(([status, [name, ingredients, description, note = example.note]]) => [
    status,
    JSON.stringify({ ...example, name, status, description, ingredients, note }, null, 2),
  ]),
);
const picked = ref("Halal");

const copied = ref("");
async function copy(id: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return; // no clipboard access: the text can still be selected by hand
  }
  copied.value = id;
  setTimeout(() => (copied.value = ""), 2000);
}

// The side menu. Groups follow the order of the sections, so the highlight only moves downwards.
const groups = [
  { title: "Getting started", ids: ["overview", "key"] },
  { title: "Making a request", ids: ["request", "curl", "javascript", "try"] },
  { title: "The response", ids: ["answer", "status", "errors", "limits"] },
  { title: "Using the data", ids: ["show", "terms"] },
  { title: "More help", ids: ["ai", "help"] },
].map((g) => ({ title: g.title, items: g.ids.flatMap((id) => sections.filter((s) => s.id === id)) }));

// The menu starts open beside the text and closed above it on small screens.
const wide = window.matchMedia("(min-width: 961px)").matches;

const current = ref(sections[0]!.id);
function follow() {
  // The last section whose top has passed just under the header. At the very end, the last one.
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const passed = sections.filter((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= 140);
  current.value = (atEnd ? sections[sections.length - 1] : passed[passed.length - 1] ?? sections[0])!.id;
}
onMounted(() => {
  follow();
  window.addEventListener("scroll", follow, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", follow));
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

    <div class="hf-section layout">
      <aside>
        <details class="menu" :open="wide">
          <summary class="menu-title">{{ t("newsPage.onThisPage") }}</summary>
          <nav :aria-label="t('newsPage.onThisPage')" lang="en">
            <details v-for="g in groups" :key="g.title" class="group" open>
              <summary>{{ g.title }}</summary>
              <ul>
                <li v-for="s in g.items" :key="s.id">
                  <a :href="`#${s.id}`" :aria-current="current === s.id ? 'location' : undefined">{{ s.title }}</a>
                </li>
              </ul>
            </details>
          </nav>
        </details>
      </aside>

      <article lang="en">
        <section v-for="s in sections" :key="s.id" :id="s.id">
          <h2>{{ s.title }}</h2>
          <p v-for="line in s.text" :key="line">{{ line }}</p>
          <ApiPlayground v-if="s.id === 'try'" />
          <div v-else-if="s.id === 'show'" class="results">
            <div v-for="r in results" :key="r.status" class="result">
              <span class="chip" :class="r.key">{{ r.status }}</span>
              <p class="meaning">{{ products[r.status]?.[2] }}</p>
              <p class="credit">Data curated and verified by Halal Formosa<br />{{ products[r.status]?.[3] ?? example.note }}</p>
            </div>
          </div>
          <template v-else-if="s.id === 'answer'">
            <div class="picker" role="group" aria-label="Example status">
              <button v-for="r in results" :key="r.status" type="button" :aria-pressed="picked === r.status" :class="picked === r.status && ['chip', r.key]" @click="picked = r.status">{{ r.status }}</button>
            </div>
            <div class="snippet">
              <button type="button" class="copy" :title="copied === s.id ? 'Copied' : 'Copy'" :aria-label="copied === s.id ? 'Copied' : 'Copy code'" @click="copy(s.id, answers[picked] ?? '')">
                <component :is="copied === s.id ? Check : Copy" :size="18" aria-hidden="true" />
              </button>
              <pre tabindex="0"><code>{{ answers[picked] }}</code></pre>
            </div>
          </template>
          <div v-else-if="s.code" class="snippet">
            <button type="button" class="copy" :title="copied === s.id ? 'Copied' : 'Copy'" :aria-label="copied === s.id ? 'Copied' : 'Copy code'" @click="copy(s.id, s.code)">
                <component :is="copied === s.id ? Check : Copy" :size="18" aria-hidden="true" />
              </button>
            <pre tabindex="0"><code>{{ s.code }}</code></pre>
          </div>
          <ul v-if="s.list">
            <li v-for="line in s.list" :key="line">{{ line }}</li>
          </ul>
        </section>
      </article>
    </div>
  </div>
</template>

<style scoped>
.request { margin-top: 12px; }

.layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 760px);
  gap: clamp(32px, 5vw, 80px);
  align-items: start;
  padding-top: clamp(36px, 4.5vw, 64px);
}

aside {
  position: sticky;
  top: calc(var(--header-height) + 24px);
  max-height: calc(100vh - var(--header-height) - 48px);
  overflow-y: auto;
}

.menu-title {
  padding-bottom: 12px;
  border-bottom: 2px solid var(--line);
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 900;
  cursor: pointer;
}

.group summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  font-weight: 800;
  list-style: none;
  cursor: pointer;
}
.group summary::-webkit-details-marker { display: none; }
.group summary::after {
  content: "";
  width: 7px;
  height: 7px;
  margin-right: 6px;
  border: solid currentColor;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.group[open] summary::after { transform: rotate(225deg); }

aside a {
  display: block;
  padding: 6px 12px;
  border-radius: 10px;
  font-size: 15px;
  line-height: 1.35;
}
aside a:hover { text-decoration: underline; text-underline-offset: 4px; }
aside a[aria-current] { background: var(--soft); font-weight: 700; }
.dark aside a[aria-current] { background: var(--card); }

article { min-width: 0; }
article section + section { margin-top: 40px; }
h2 { margin-bottom: 12px; font-size: 27px; font-weight: 900; line-height: 1.15; }
article p, article li { max-width: 68ch; line-height: 1.6; margin-bottom: 8px; }
article ul { list-style: disc; padding-left: 22px; }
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
  overflow-x: auto;
  /* The first line stays clear of the Copy button. */
  padding: 48px 20px 16px;
  border: 2px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  font-size: 14px;
  line-height: 1.6;
}

.results { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-bottom: 16px; }
.result { padding: 16px 20px; border: 2px solid var(--line); border-radius: 14px; background: var(--card); }
.chip { display: inline-block; padding: 4px 14px; border-radius: 999px; font-weight: 800; color: #fff; }
.picker button.chip { border-color: transparent; }
.chip.halal { background: var(--color-halal); }
.chip.friendly { background: var(--color-friendly); }
.chip.syubhah { background: var(--color-syubhah); color: #000; }
.chip.haram { background: var(--color-haram); }
.picker { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.picker button { min-height: 40px; padding: 4px 16px; border: 2px solid var(--line); border-radius: 999px; font-weight: 800; }
article .result .meaning { margin: 10px 0; }
article .result .credit { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.5; }

@media (max-width: 960px) {
  .layout { grid-template-columns: minmax(0, 700px); justify-content: center; gap: 28px; }
  aside { position: static; max-height: none; }
}
</style>
