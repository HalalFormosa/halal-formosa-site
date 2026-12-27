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

test("Every audience on /pricing is explained in both languages", async () => {
  const { AUDIENCES, TRIAL_LINKS } = await import("../src/data/plans.ts");
  for (const name of ["en", "zh-tw"]) {
    const { pricing, pricingPage } = load(name);
    assert.deepEqual(Object.keys(pricingPage.models).sort(), [...AUDIENCES].sort());
    for (const key of AUDIENCES) {
      assert.ok(pricing.audience[key], `${name} ${key} has a button`);
      assert.ok(pricingPage.overview.rows[key], `${name} ${key} is in the overview`);
      assert.ok(pricingPage.models[key].questions.length, `${name} ${key} has questions`);
      if (key !== "vendor") assert.ok(pricingPage.models[key].steps.length, `${name} ${key} has steps`);
    }
    for (const key of Object.keys(TRIAL_LINKS)) assert.ok(pricingPage.models[key].limits.length, `${name} ${key} has limits`);
  }
});
