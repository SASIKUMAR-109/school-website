export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://sri-vidhya-nikethan.netlify.app";

export function pageAlternates(locale: string, path: string) {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      en: `/en${path}`,
      te: `/te${path}`,
      "x-default": `/en${path}`,
    },
  };
}