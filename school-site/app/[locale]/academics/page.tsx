import Link from "next/link";
import { getTranslations } from "next-intl/server";
import AcademicsShell from "@/components/academics/AcademicsShell";
import { siteInfo } from "@/lib/site";
import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import { ArrowRight } from "lucide-react";
export const dynamic = "force-dynamic";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Academics" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: pageAlternates(locale, "/academics"),
  };
}
export default async function AcademicsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Academics" });
  const classes = Array.from({ length: siteInfo.highestClass }, (_, i) => i + 1);

  return (
    <AcademicsShell title={t("title")} isTe={locale === "te"}>
      <p className="mb-8 max-w-2xl leading-relaxed text-gray-700">{t("intro")}</p>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {classes.map((c) => (
          <li key={c}>
            <Link
              href={`/${locale}/academics/${c}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-6 text-xl font-semibold text-primary shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
            >
              <span>{t("classN", { number: c })}</span>
              <ArrowRight className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </AcademicsShell>
  );
}