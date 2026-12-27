import { test } from "node:test";
import assert from "node:assert/strict";
import { placeGroup, projectPlace, summarisePlaces } from "../src/lib/placeMap.ts";

test("groups every place type in use on 2026-12-27", () => {
  const expected = {
    "Halal Restaurant": "eat",
    "Muslim-friendly Restaurant": "eat",
    "Vegan Restaurant": "eat",
    "Halal Indonesian Restaurant": "eat",
    "Muslim-friendly Indonesian Restaurant": "eat",
    "Muslim-friendly Stall": "eat",
    "Halal Stall": "eat",
    "Halal Kitchen": "eat",
    "Muslim-friendly Bakery": "eat",
    "Muslim-friendly Accomodation": "stay",
    Mosque: "pray",
    "Prayer Room": "pray",
    "Muslim-friendly Environment": "spaces",
    "Muslim-friendly Souvenirs": "shop",
    "Butcher Shop": "shop",
  } as const;
  for (const [name, group] of Object.entries(expected)) assert.equal(placeGroup(name), group, name);
});

test("a corrected spelling of Accommodation still counts as stay", () => {
  assert.equal(placeGroup("Muslim-friendly Accommodation"), "stay");
});

test("an unknown type is grouped as other", () => {
  assert.equal(placeGroup("Swimming Pool"), "other");
  assert.equal(placeGroup(""), "other");
});

test("Taipei lands in the north of the map and Kaohsiung in the south", () => {
  const taipei = projectPlace(121.517, 25.047)!;
  const kaohsiung = projectPlace(120.302, 22.639)!;
  assert.ok(taipei.y < 80 && taipei.x > 290);
  assert.ok(kaohsiung.y > 360 && kaohsiung.x < 180);
});

test("Penghu, Kinmen and Matsu fall outside the drawing", () => {
  assert.equal(projectPlace(119.566, 23.565), null);
  assert.equal(projectPlace(118.317, 24.432), null);
  assert.equal(projectPlace(119.951, 26.16), null);
});

test("missing or broken coordinates are not drawn", () => {
  assert.equal(projectPlace(null, 25), null);
  assert.equal(projectPlace(121, undefined), null);
  assert.equal(projectPlace(Number.NaN, 25), null);
  assert.equal(projectPlace(0, 0), null);
});

test("summary counts every place, including ones it cannot draw", () => {
  const s = summarisePlaces([
    { lng: 121.517, lat: 25.047, type: "Halal Restaurant" },
    { lng: 121.517, lat: 25.047, type: "Mosque" },
    { lng: 118.317, lat: 24.432, type: "Halal Stall" },
    { lng: null, lat: null, type: "Something new" },
  ]);
  assert.equal(s.total, 4);
  assert.deepEqual(s.counts, { eat: 2, stay: 0, pray: 1, spaces: 0, shop: 0, other: 1 });
  assert.equal(s.undrawn, 2);
  assert.match(s.dots.eat, /^M[\d.]+ [\d.]+h0$/);
  assert.equal(s.dots.other, "");
});
