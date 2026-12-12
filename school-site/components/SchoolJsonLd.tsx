import { SITE_URL } from "@/lib/seo";
import { siteInfo } from "@/lib/site";

export default function SchoolJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "School",
    name: "Sri Vidhya Nikethan E.M. School",
    url: SITE_URL,
    logo: `${SITE_URL}/og-image-v2.png`,
    image: `${SITE_URL}/og-image-v2.png`,
    telephone: siteInfo.phone,
    email: siteInfo.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "West Vipparru, Pentapadu Mandal",
      addressLocality: "West Godavari District",
      addressRegion: "Andhra Pradesh",
      postalCode: "534165",
      addressCountry: "IN",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}