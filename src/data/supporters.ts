import alHadi from "@/assets/supporters/al-hadi.webp";
import amanahGroup from "@/assets/supporters/amanah-group.webp";
import crossbond from "@/assets/supporters/crossbond.webp";
import dakwahHalalFoundation from "@/assets/supporters/dakwah-halal-foundation.webp";
import formmit from "@/assets/supporters/formmit.webp";
import halalImaTaiwanLogo from "@/assets/supporters/halal-ima-taiwan-logo.webp";
import kdeiTaipei from "@/assets/supporters/kdei-taipei.webp";
import imaTaiwanLogo from "@/assets/supporters/ima-taiwan-logo.webp";
import islamTaiwan from "@/assets/supporters/islam-taiwan.webp";
import iatLogo from "@/assets/supporters/iat-logo.webp";
import kedaiSriRahayu from "@/assets/supporters/kedai-sri-rahayu.webp";
import kulinerHalal from "@/assets/supporters/kuliner-halal.webp";
import tgm from "@/assets/supporters/tgm.webp";

export type Supporter = { name: string; logo: string; url: string };

// Switched off before the 2026 redesign. Their logos are still in public/supporters:
// - Islamic Commercial Development, Ltd (icd-taiwan.webp), https://www.icdhalal.com/
// - Mahkota Taiwan and Nihao Indo (nihao-indo.jpg), https://www.youtube.com/@nihaoindonesia8855
export const SUPPORTERS: Supporter[] = [
  { name: "Al-Hadi Taiwan Islamic Education & Culture Center", logo: alHadi, url: "https://alhaditaiwan.org/" },
  { name: "Amanah Group", logo: amanahGroup, url: "https://www.instagram.com/amanah.tw/" },
  { name: "CrossBond", logo: crossbond, url: "https://www.crossbond.tw/" },
  { name: "Dakwah Halal Foundation", logo: dakwahHalalFoundation, url: "https://halal.org.tw/" },
  { name: "Forum Mahasiswa Muslim Indonesia di Taiwan", logo: formmit, url: "https://formmit.or.id/" },
  { name: "Halal IMA Taiwan", logo: halalImaTaiwanLogo, url: "https://www.instagram.com/ima_taiwan/?hl=en" },
  { name: "Indonesia Economic and Trade Office in Taiwan", logo: kdeiTaipei, url: "https://www.kdei-taipei.org" },
  { name: "International Madani Association Taiwan", logo: imaTaiwanLogo, url: "https://www.instagram.com/ima_taiwan/?hl=en" },
  { name: "Islam Taiwan", logo: islamTaiwan, url: "https://www.islamtaiwan.com/en" },
  { name: "Islamic Association of Taiwan", logo: iatLogo, url: "https://www.iat.org.tw" },
  { name: "Kedai Sri Rahayu", logo: kedaiSriRahayu, url: "https://www.facebook.com/sri.rahayu.cks/" },
  { name: "Kuliner Halal Taiwan", logo: kulinerHalal, url: "https://www.instagram.com/kulinerhalaltaiwan/" },
  { name: "Taipei Grand Mosque", logo: tgm, url: "https://www.taipeimosque.org.tw/" },
];
