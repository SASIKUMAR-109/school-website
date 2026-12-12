import { getTranslations,getLocale } from "next-intl/server";
import PageHeader from "@/components/PageHeader";
import EventCard from "@/components/EventCard";
import { getPublishedEvents } from "@/lib/events";
import { cardImage } from "@/lib/cloudinary";
import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Events" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: pageAlternates(locale, "/events"),
  };
}

export default async function EventsPage(){
  const locale =await getLocale()
  const t = await getTranslations({ locale, namespace: "Events" });
  const events = await getPublishedEvents();
  const isTe = locale === "te";

  function formatDate(date: string | null) {
    if (!date) return null;
    return new Date(date).toLocaleDateString(isTe ? "te-IN" : "en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  return (
    <>
      <PageHeader title={t("title")} intro={t("intro")} />

      <section className="px-4 pb-8 pt-8 lg:px-6 lg:pb-16">
        {events.length === 0 ? (
          <p className="text-center text-text-muted">{t("empty")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                image={cardImage(event.image_url)}
                alt={isTe ? event.image_alt_te : event.image_alt_en}
                title={isTe ? event.title_te : event.title_en}
                icon={event.icon}
                date={formatDate(event.event_date)}
                isTe={isTe}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}