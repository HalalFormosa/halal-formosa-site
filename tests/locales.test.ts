import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const load = (name: string) =>
  JSON.parse(readFileSync(new URL(`../src/locales/${name}.json`, import.meta.url), "utf8"));

const paths = (value: unknown, prefix = ""): string[] =>
  value !== null && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => paths(v, prefix ? `${prefix}.${k}` : k))
    : [prefix];

test("English and Chinese have the same strings on the redesigned pages", () => {
  const en = load("en");
  const zh = load("zh-tw");
  for (const key of ["home", "join", "header", "footer", "pricing", "pricingPage", "newsPage", "aboutPage", "faqPage", "contactPage", "privacyPage", "termsPage", "analytics", "locationAnalytics"]) {
    assert.ok(en[key], `en.json has "${key}"`);
    assert.deepEqual(paths(zh[key]).sort(), paths(en[key]).sort(), key);
  }
});
