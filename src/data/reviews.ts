// Real Google Play reviews, copied word for word and never translated or shortened.
// The rating is a snapshot: update the three numbers together from the Play listing.
export const PLAY_URL = "https://play.google.com/store/apps/details?id=com.rcreative.halalformosa";

export const PLAY_RATING = { stars: "4.9", ratings: 108, checked: "2026-12" };

/** wideOnly: left out on phones, where the page is long. Every review stays on the Play listing. */
export type Review = { name: string; stars: 1 | 2 | 3 | 4 | 5; lang: string; text: string; wideOnly?: true };

export const REVIEWS: Review[] = [
  {
    name: "Nisar Shaik",
    stars: 5,
    lang: "en",
    text: "As a Muslim living in Taiwan, finding halal food can be stressful at times. This app has been a real help for me. It clearly shows which products are halal and which are not. I truly appreciate this app and highly recommend it to Muslims living in or visiting Taiwan.",
  },
  {
    name: "Muhammad Farid",
    stars: 5,
    lang: "en",
    text: "Easy and convenient to use. You can verify halal status for food, find nearest prayer room or mosque, locate halal restaurant and proper conversation to ask local seller on halal food status. Thank you, I am enjoying this app while staying in Taiwan.",
    wideOnly: true,
  },
  {
    name: "Nadj Guiaman",
    stars: 5,
    lang: "en",
    text: "As a Muslim first time living here in Taiwan, this app really helps me to find a food suitable for Muslim.",
  },
  {
    name: "Rahmanita Syukri",
    stars: 5,
    lang: "id",
    text: "Keren bangett semoga makin banyak Pabrik dan store di Taiwan memakai bahan muslim friendly :)",
  },
  {
    name: "Abbas Karim",
    stars: 5,
    lang: "en",
    text: "very functional and good app for Muslims to use in Taiwan",
    wideOnly: true,
  },
];
