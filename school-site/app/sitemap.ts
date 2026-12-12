import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { siteInfo } from "@/lib/site";
import { getSubjectsForClass } from "@/lib/academics";

export const revalidate = 3600; // rebuild the list at most once an hour

const locales = ["en", "te"];
const staticPaths = ["", "/about", "/academics", "/admissions", "/events", "/contact"];

function entry(path: string): MetadataRoute.Sitemap {
  return locales.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: {
        en: `${SITE_URL}/en${path}`,
        te: `${SITE_URL}/te${path}`,
      },
    },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = staticPaths.flatMap(entry);

  try {
    for (let c = 1; c <= siteInfo.highestClass; c++) {
      urls.push(...entry(`/academics/${c}`));
      const subjects = await getSubjectsForClass(c);
      for (const s of subjects) urls.push(...entry(`/academics/${c}/${s.id}`));
    }
  } catch (err) {
    console.error("sitemap: could not load academics pages", err);
  }

  return urls;
}