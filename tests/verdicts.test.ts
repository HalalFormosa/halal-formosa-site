import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewShare, verdictTotal } from "../src/lib/verdicts.ts";

test("totals and share match the figures read on 2026-12-27", () => {
  const totals = { halal: 401, muslimFriendly: 1025, syubhah: 891, haram: 275 };
  assert.equal(verdictTotal(totals), 2592);
  assert.equal(reviewShare(totals), 45);
});

test("no products gives 0, not NaN", () => {
  assert.equal(reviewShare({ halal: 0, muslimFriendly: 0, syubhah: 0, haram: 0 }), 0);
});
