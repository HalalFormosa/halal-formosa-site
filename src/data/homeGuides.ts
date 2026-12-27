import hotpot from "@/assets/home/guide-hotpot.webp";
import mainStation from "@/assets/home/guide-main-station.webp";
import mainStationWide from "@/assets/home/guide-main-station-wide.webp";
import type { GuideLink } from "@/lib/siteData";

// Chosen by hand, because the newest article may be an event that has finished.
// The first two are shown with a picture. These titles appear straight away and
// are then replaced by the current ones from the news table; if an article has
// been removed there, the newest ones fill the gap.
export const HOME_GUIDES: GuideLink[] = [
  { slug: "halal-food-near-taipei-main-station", title: "Halal Food Near Taipei Main Station (2026)", header_image: null },
  { slug: "halal-hotpot-taipei", title: "Halal Hotpot in Taipei: Where to Eat (2026)", header_image: null },
  { slug: "halal-food-near-taipei-101", title: "Halal Food Near Taipei 101 (2026)", header_image: null },
  { slug: "changs-halal-beef-noodle-taipei", title: "Chang's Halal Beef Noodle in Taipei: Address, Menu and Tips", header_image: null },
];

// Smaller copies of the header pictures. The hotpot one is cropped to leave out
// a tray of pale meat that could be mistaken for pork.
export const HOME_GUIDE_IMAGES: Record<string, string> = {
  "halal-food-near-taipei-main-station": mainStation,
  "halal-hotpot-taipei": hotpot,
};

// For the wide picture at the top of the article itself.
export const WIDE_GUIDE_IMAGES: Record<string, string> = {
  ...HOME_GUIDE_IMAGES,
  "halal-food-near-taipei-main-station": mainStationWide,
};
