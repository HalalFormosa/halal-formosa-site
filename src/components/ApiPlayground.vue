<script setup lang="ts">
import CodeBlock from "@/components/CodeBlock.vue";

// A worked example: one real product copied from our database. Nothing is sent anywhere.
const props = defineProps<{ url: string }>();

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

const request = [
  `POST ${props.url}`,
  // Made-up keys: a copy of this request is refused.
  "apikey: sb_publishable_dummy_q7Lm2XvT9aKd",
  "x-api-key: hfk_dummy_8c1f4a7e2b9d5036",
  "Content-Type: application/json",
  "",
  `{ "barcode": "${product.barcode}" }`,
].join("\n");
</script>

<template>
  <div>
    <h3>Request</h3>
    <CodeBlock :code="request" />

    <h3>Response: 200</h3>
    <CodeBlock :code="JSON.stringify(product, null, 2)" />

    <h3>Shown to your users</h3>
    <div class="found">
      <div class="photos">
        <img src="/demo/pineapple-cake-front.jpg" alt="Front of the pack" width="600" height="800" loading="lazy" />
        <img src="/demo/pineapple-cake-back.jpg" alt="Back of the pack" width="600" height="800" loading="lazy" />
      </div>
      <div>
        <span class="status">{{ product.status }}</span>
        <p class="name">{{ product.name }}</p>
        <p>{{ product.description }}</p>
        <p class="credit">{{ product.credit }}<br />{{ product.note }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
h3 { margin: 18px 0 8px; font-size: 18px; font-weight: 900; }
.found { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 16px; padding: 16px 20px; border: 2px solid var(--line); border-radius: 14px; background: var(--card); }
.photos { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; align-content: start; }
.photos img { width: 100%; height: auto; border-radius: 8px; }
/* The brand colour of the Muslim-friendly status. */
.status { display: inline-block; padding: 4px 14px; border-radius: 999px; background: var(--color-friendly); color: #fff; font-weight: 800; }
.name { margin: 8px 0; font-weight: 800; }
.credit { margin-top: 8px; color: var(--muted); font-size: 13px; }
@media (max-width: 640px) {
  .found { grid-template-columns: minmax(0, 1fr); }
}
</style>
