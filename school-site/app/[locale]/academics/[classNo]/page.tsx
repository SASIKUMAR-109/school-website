import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import AcademicsShell from "@/components/academics/AcademicsShell";
import { getSubjectsForClass, isValidClass } from "@/lib/academics";
import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; classNo: string }>;
}): Promise<Metadata> {
  const { locale, classNo: raw } = await params;
  const classNo = Number(raw);
  if (!isValidClass(classNo)) return {};

  const t = await getTranslations({ locale, namespace: "Academics" });
  return {
    title: t("classN", { number: classNo }),
    description: t("intro"),
    alternates: pageAlternates(locale, `/academics/${classNo}`),
  };
}

export default async function ClassPage({
  params,
}: {
  params: Promise<{ locale: string; classNo: string }>;
}) {
  const { locale, classNo: raw } = await params;
  const classNo = Number(raw);
  if (!isValidClass(classNo)) notFound();

  const t = await getTranslations({ locale, namespace: "Academics" });
  const subjects = await getSubjectsForClass(classNo);

  return (
    <AcademicsShell
        title={t("classN", { number: classNo })}
        isTe={locale === "te"}
        backHref={`/${locale}/academics`}
        backLabel={t("backToClasses")}
        crumbs={[
          { label: t("title"), href: `/${locale}/academics` },
          { label: t("classN", { number: classNo }) },
        ]}
>
      {subjects.length === 0 ? (
        <p className="text-gray-700">{t("emptyClass")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <li key={s.id}>
              <Link
                href={`/${locale}/academics/${classNo}/${s.id}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-5 text-lg font-medium leading-relaxed text-primary shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
              >
                <span>{locale === "te" ? s.nameTe : s.nameEn}</span>
                <ArrowRight className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AcademicsShell>
  );
}