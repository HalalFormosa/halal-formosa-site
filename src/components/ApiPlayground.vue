<script setup lang="ts">
import { computed, ref } from "vue";

// A demo: one real product copied from our database. Nothing is sent anywhere.
const product = {
  barcode: "4710273490038",
  name: "Chia Te Pineapple Cake 12-piece Gift Box",
  status: "Muslim-friendly",
  description:
    "Muslim-friendly ingredients, OK. We have confirmed with the manufacturer, that the butter made only from pure milk and egg only.",
  ingredients: "Flour, Butter, Eggs, Sugar, Winter Melon, Pineapple, Maltose, Salt.",
  updated_at: "2026-12-26T06:20:13Z",
  photo: "https://halalformosa.com/demo/pineapple-cake-front.jpg",
  photo_back: "https://halalformosa.com/demo/pineapple-cake-back.jpg",
  credit: "Data curated and verified by Halal Formosa",
  note: "Ingredient check, not halal certification",
};

const tries = [
  { label: "A product we have", barcode: product.barcode },
  { label: "One we don't have", barcode: "4710000000000" },
  { label: "Not a barcode", barcode: "abc" },
];

const barcode = ref(product.barcode);
const sent = ref<string | null>(null);

// The same checks and messages as the real lookup.
const answer = computed(() => {
  if (sent.value === null) return null;
  if (!/^[0-9]{8,14}$/.test(sent.value)) return { code: 400, body: { error: "Send a barcode of 8 to 14 digits." } };
  if (sent.value !== product.barcode) return { code: 404, body: { error: "We do not have this product." } };
  return { code: 200, body: product };
});

function send(value = barcode.value) {
  barcode.value = value;
  sent.value = value.trim();
}
</script>

<template>
  <div class="play">
    <form @submit.prevent="send()">
      <label for="demo-barcode">Barcode</label>
      <div class="row">
        <input id="demo-barcode" v-model="barcode" inputmode="numeric" autocomplete="off" />
        <button type="submit" class="hf-button">Send</button>
      </div>
    </form>
    <div class="tries">
      <button v-for="t in tries" :key="t.label" type="button" @click="send(t.barcode)">{{ t.label }}</button>
    </div>

    <div aria-live="polite">
      <template v-if="answer">
        <p class="code">Response: {{ answer.code }}</p>
        <div v-if="answer.code === 200" class="found">
          <div class="photos">
            <img src="/demo/pineapple-cake-front.jpg" alt="Front of the pack" width="600" height="800" />
            <img src="/demo/pineapple-cake-back.jpg" alt="Back of the pack" width="600" height="800" />
          </div>
          <div>
            <span class="status">{{ product.status }}</span>
            <p class="name">{{ product.name }}</p>
            <p>{{ product.description }}</p>
            <p class="credit">{{ product.credit }}<br />{{ product.note }}</p>
          </div>
        </div>
        <pre tabindex="0"><code>{{ JSON.stringify(answer.body, null, 2) }}</code></pre>
      </template>
    </div>
  </div>
</template>

<style scoped>
.play { padding: 20px; border: 2px solid var(--line); border-radius: 14px; background: var(--card); }
label { display: block; margin-bottom: 6px; font-weight: 800; }
.row { display: flex; gap: 8px; }
input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 0 14px;
  border: 2px solid var(--line);
  border-radius: 10px;
  background: var(--page);
}
.tries { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.tries button { min-height: 36px; padding: 2px 14px; border: 2px solid var(--line); border-radius: 999px; font-size: 14px; font-weight: 700; }
.code { margin: 18px 0 10px; font-weight: 800; }
.found { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 16px; margin-bottom: 14px; }
.photos { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; align-content: start; }
.photos img { width: 100%; height: auto; border-radius: 8px; }
/* The brand colour of the Muslim-friendly status. */
.status { display: inline-block; padding: 4px 14px; border-radius: 999px; background: var(--color-friendly); color: #fff; font-weight: 800; }
.name { margin: 8px 0; font-weight: 800; }
.credit { margin-top: 8px; color: var(--muted); font-size: 13px; }
pre { overflow-x: auto; padding: 14px 16px; border: 2px solid var(--line); border-radius: 10px; font-size: 13px; line-height: 1.6; }
@media (max-width: 640px) {
  .found { grid-template-columns: minmax(0, 1fr); }
}
</style>
