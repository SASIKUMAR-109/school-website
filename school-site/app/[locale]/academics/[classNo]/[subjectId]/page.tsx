import Link from "next/link";
import { notFound } from "next/navigation";
import AcademicsShell from "@/components/academics/AcademicsShell";
import {
  getResourcesForSubject,
  getSubjectById,
  getSubjectsForClass,
  isValidClass,
} from "@/lib/academics";

export const dynamic = "force-dynamic";

const t = {
  en: {
    cls: "Class",
    back: "← Subjects",
    textbook: "Textbook",
    notes: "Notes",
    open: "Open on official site",
    empty: "Official links for this subject will be added soon.",
    note: "These links open the official Andhra Pradesh government sites in a new tab.",
  },
  te: {
    cls: "తరగతి",
    back: "← సబ్జెక్టులు",
    textbook: "పాఠ్యపుస్తకం",
    notes: "నోట్స్",
    open: "అధికారిక సైట్‌లో తెరవండి",
    empty: "ఈ సబ్జెక్టు అధికారిక లింకులు త్వరలో జోడించబడతాయి.",
    note: "ఈ లింకులు ఆంధ్రప్రదేశ్ ప్రభుత్వ అధికారిక సైట్లను కొత్త ట్యాబ్‌లో తెరుస్తాయి.",
  },
} as const;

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
  // the subject must exist, be published, and be ticked for this class
  if (!subject || !classSubjects.some((x) => x.id === subjectId)) notFound();

  const resources = await getResourcesForSubject(classNo, subjectId);
  const L = locale === "te" ? t.te : t.en;
  const subjectName = locale === "te" ? subject.nameTe : subject.nameEn;

   return (
    <AcademicsShell
      title={`${L.cls} ${classNo}: ${subjectName}`}
      isTe={locale === "te"}
      backHref={`/${locale}/academics/${classNo}`}
      backLabel={L.back}
    >
      {resources.length === 0 ? (
        <p className="text-gray-700">{L.empty}</p>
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
                    {r.kind === "textbook" ? L.textbook : L.notes}
                  </p>
                  <p className="text-lg font-medium leading-relaxed text-primary">
                    {locale === "te" ? r.titleTe : r.titleEn}
                  </p>
                </div>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {L.open}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-gray-600">{L.note}</p>
        </>
      )}
    </AcademicsShell>
  );
}