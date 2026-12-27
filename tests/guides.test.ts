import { test } from "node:test";
import assert from "node:assert/strict";
import { createPlaceMatcher, guideGroup, sizedImage } from "../src/lib/guides.ts";

test("articles are grouped by dish, area, good to know, or news", () => {
  const cases: [string, string][] = [
    ["Halal Hotpot in Taipei: Where to Eat (2026)", "dish"],
    ["Chang's Halal Beef Noodle in Taipei: Address, Menu and Tips", "dish"],
    ["Halal Food Near Taipei 101 (2026)", "area"],
    ["Top 10 Halal-Friendly Restaurants in Taipei", "area"],
    ["Taiwan Halal Food: Where to Eat and What to Check (2026)", "area"],
    ["The Ultimate Guide to Islamic Culture in Taipei", "know"],
    ["The Rise of Halal Taiwan: 2026 Trends and the Digital Halal Ecosystem", "know"],
    ["Taipei Grand Mosque Winter Halal Bazaar 2026: 5-6 December", "news"],
    ["2026 | 1447 H Ramadan Announcement", "news"],
    ["Something nobody planned for", "news"],
  ];
  for (const [title, group] of cases) assert.equal(guideGroup(title), group, title);
});

test("only pictures in our own storage are resized", () => {
  assert.equal(
    sizedImage("https://x.supabase.co/storage/v1/object/public/news-images/a.jpg", 800),
    "https://x.supabase.co/storage/v1/render/image/public/news-images/a.jpg?width=800&quality=70&resize=contain"
  );
  assert.equal(sizedImage("https://example.com/a.jpg", 800), "https://example.com/a.jpg");
});

test("a place links to its listing only when the match is certain", () => {
  const match = createPlaceMatcher([
    { id: 202, name: "米斯特·穆中東烤肉 Mr. Mo B.B.Q" },
    { id: 169, name: "Fried Chicken Master - Xinyi Branch" },
    { id: 5, name: "Fried Chicken Master Gongguan Branch" },
    { id: 28, name: "Safranbolu Turkish Restaurant" },
    { id: 36, name: "Masala Art" },
    { id: 63, name: "Asrah Indian Cuisine 亞瑟蘭印度料理板橋店" },
    { id: 70, name: "Asrah Indian Cuisine 亞瑟蘭印度料理內湖店" },
    { id: 80, name: "Ijysheng Zhuanjing Store 一之軒 莊敬店" },
    { id: 81, name: "Bafang Halal Kitchen 八方 三峽店" },
    { id: 90, name: "Mosque" },
  ]);
  assert.equal(match("Mr. Mo B.B.Q (米斯特·穆中東烤肉)"), 202);
  assert.equal(match("Fried Chicken Master, Xinyi Branch"), 169);
  assert.equal(match("4. Safranbolu Turkish Restaurant (番紅花城土耳其餐廳)"), 28);
  assert.equal(match("Fried Chicken Master"), null, "no branch named");
  assert.equal(match("Masala Art 印度香料王 (圓山花博店)"), null, "names a branch we do not list");
  assert.equal(match("Ijysheng Zhuanjing Store"), 80);
  assert.equal(match("Bafang Halal Kitchen"), null, "the listing is one branch, the article means the chain");
  assert.equal(match("Asrah Indian Cuisine"), null, "two listings");
  assert.equal(match("Mosque"), null, "one word is too vague");
  assert.equal(match("Halal status"), null);
});
