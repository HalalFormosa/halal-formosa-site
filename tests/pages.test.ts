import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUSINESS_PLANS, BUSINESS_ROWS, BUSINESS_SELLING_ROWS, CUSTOMER_ROWS, SELLER_PLANS, SELLER_ROWS } from "../src/data/plans.ts";
import { articleId } from "../src/lib/legal.ts";
import { countTypes } from "../src/lib/placeMap.ts";

const load = (name: string) =>
  JSON.parse(readFileSync(new URL(`../src/locales/${name}.json`, import.meta.url), "utf8"));

test("every plan row has a cell for each plan and wording in both languages", () => {
  for (const locale of ["en", "zh-tw"]) {
    const { pricingPage, pricing } = load(locale);
    for (const row of CUSTOMER_ROWS) {
      assert.equal(row.cells.length, 2, row.key);
      assert.ok(pricingPage.rows[row.key].label, `${locale} ${row.key}`);
      for (const cell of row.cells) if (typeof cell === "string") assert.ok(pricingPage.cells[cell], cell);
    }
    for (const row of BUSINESS_ROWS) {
      assert.equal(row.cells.length, BUSINESS_PLANS.length, row.key);
      assert.ok(pricingPage.businessRows[row.key], `${locale} ${row.key}`);
    }
    for (const row of [...SELLER_ROWS, ...BUSINESS_SELLING_ROWS]) {
      assert.equal(row.cells.length, 3, row.key);
      assert.ok(pricingPage.plannedRows[row.key], `${locale} ${row.key}`);
      for (const cell of row.cells)
        if (typeof cell === "string" && !cell.startsWith("NT$")) assert.ok(pricingPage.cells[cell], cell);
    }
    for (const key of SELLER_PLANS) assert.ok(pricingPage.planned.plans[key].title, `${locale} ${key}`);
    for (const plan of BUSINESS_PLANS) assert.ok(pricing.business.plans[plan.key].title);
  }
});

test("legal sections get the same, unique address in both languages", () => {
  for (const page of ["privacyPage", "termsPage"]) {
    const ids = (name: string) =>
      load(name)[page].sections.map((s: { title: string }, i: number) => articleId(s.title, i));
    assert.deepEqual(ids("zh-tw"), ids("en"), page);
    assert.equal(new Set(ids("en")).size, ids("en").length, page);
  }
  assert.equal(articleId("Article 3A - Academic Research", 3), "article-3a");
  assert.equal(articleId("Contact", 3), "section-4");
});

test("places are counted by type inside each group, largest first", () => {
  const row = (type: string) => ({ type, lng: null, lat: null });
  assert.deepEqual(
    countTypes([row("Mosque"), row("Halal Stall"), row("Halal Restaurant"), row("Halal Restaurant"), row("")]),
    [
      { key: "eat", count: 3, types: [{ name: "Halal Restaurant", count: 2 }, { name: "Halal Stall", count: 1 }] },
      { key: "pray", count: 1, types: [{ name: "Mosque", count: 1 }] },
      { key: "other", count: 1, types: [{ name: "", count: 1 }] },
    ]
  );
});
