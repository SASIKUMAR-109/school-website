import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import AcademicsShell from "@/components/academics/AcademicsShell";
import {
  getResourcesForSubject,
  getSubjectById,
  getSubjectsForClass,
  isValidClass,
} from "@/lib/academics";
import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; classNo: string; subjectId: string }>;
}): Promise<Metadata> {
  const { locale, classNo: c, subjectId: s } = await params;
  const classNo = Number(c);
  const subjectId = Number(s);
  if (!isValidClass(classNo) || !Number.isInteger(subjectId)) return {};

  const subject = await getSubjectById(subjectId);
  if (!subject) return {};

  const t = await getTranslations({ locale, namespace: "Academics" });
  const name = locale === "te" ? subject.nameTe : subject.nameEn;

  return {
    title: t("classSubjectTitle", { number: classNo, subject: name }),
    description: t("officialNote"),
    alternates: pageAlternates(locale, `/academics/${classNo}/${subjectId}`),
  };
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ locale: string; classNo: string; subjectId: string }>;
}) {
  const { locale, classNo: c, subjectId: s } = await params;
  const classNo = Number(c);
  const subjectId = Number(s);
  if (!isValidClass(classNo) || !Number.isInteger(subjectId)) notFound();

  const [subject, classSubjects] = await Promise.all([
    getSubjectById(subjectId),
    getSubjectsForClass(classNo),
  ]);
  if (!subject || !classSubjects.some((x) => x.id === subjectId)) notFound();

  const resources = await getResourcesForSubject(classNo, subjectId);
  const t = await getTranslations({ locale, namespace: "Academics" });
  const isTe = locale === "te";
  const subjectName = isTe ? subject.nameTe : subject.nameEn;

  return (
    <AcademicsShell
      title={t("classSubjectTitle", { number: classNo, subject: subjectName })}
      isTe={isTe}
      backHref={`/${locale}/academics/${classNo}`}
      backLabel={t("backToSubjects")}
      crumbs={[
        { label: t("title"), href: `/${locale}/academics` },
        { label: t("classN", { number: classNo }), href: `/${locale}/academics/${classNo}` },
        { label: subjectName },
      ]}
    >
      {resources.length === 0 ? (
        <p className="text-gray-700">{t("emptySubject")}</p>
      ) : (
        <>
          <ul className="space-y-3">
            {resources.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    {r.kind === "textbook" ? t("textbook") : t("notes")}
                  </p>
                  <p className="text-lg font-medium leading-relaxed text-primary">
                    {isTe ? r.titleTe : r.titleEn}
                  </p>
                </div>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t("openOfficial")}
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-gray-600">{t("officialNote")}</p>
        </>
      )}
    </AcademicsShell>
  );
}