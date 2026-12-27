import { test } from "node:test";
import assert from "node:assert/strict";
import { pickReels, reelTitle } from "../src/lib/reels.ts";

const row = (caption: string | null, n: number, video: string | null = `https://v/${n}`) => ({
  caption,
  permalink: `https://www.instagram.com/reel/${n}/`,
  thumbnail_url: `https://t/${n}`,
  video_url: video,
});

test("a reel's title is its first line with words, without emoji or hashtags", () => {
  assert.equal(reelTitle("🇹🇼 MUSLIM TRAVELLERS, TAIWAN IS CALLING!\n\nMore"), "MUSLIM TRAVELLERS, TAIWAN IS CALLING!");
  assert.equal(reelTitle("🐟✨\n#duet with @someone #halal"), "with @someone");
  assert.equal(reelTitle("清真美食在台北 😍"), "清真美食在台北");
  assert.equal(reelTitle("Only 150 people"), "Only 150 people");
  assert.equal(reelTitle(null), "");
});

test("a reel posted twice is shown once, using the copy that can be played", () => {
  const reels = pickReels([row("Burger deal", 1, null), row("🍔 Burger deal", 2), row("Hotpot", 3)], 6);
  assert.deepEqual(reels.map((r) => [r.title, r.link.at(-2), !!r.video]), [["Burger deal", "2", true], ["Hotpot", "3", true]]);
});

test("reels without words, a picture or a safe link are left out, and the number is limited", () => {
  const unsafe = { ...row("Bad link", 1), permalink: "javascript:alert(1)" };
  const noPicture = { ...row("No picture", 2), thumbnail_url: null };
  assert.deepEqual(pickReels([row("😍", 0), unsafe, noPicture], 6), []);
  assert.equal(pickReels([1, 2, 3, 4].map((n) => row(`Reel ${n}`, n)), 3).length, 3);
});

test("expired videos open on Instagram and expired pictures are left out", () => {
  const now = Date.parse("2026-12-27T00:00:00Z");
  const oe = (day: string) => `?oe=${(Date.parse(`${day}T00:00:00Z`) / 1000).toString(16).toUpperCase()}`;
  const old = row("Old video", 1, `https://v/1${oe("2026-12-26")}`);
  const fresh = row("Fresh video", 2, `https://v/2${oe("2026-12-28")}`);
  const noPicture = { ...row("Old picture", 3), thumbnail_url: `https://t/3${oe("2026-12-26")}` };
  assert.deepEqual(pickReels([old, fresh, noPicture], 6, now).map((r) => [r.title, !!r.video]), [["Old video", false], ["Fresh video", true]]);
});
