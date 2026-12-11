import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubjectsForClass, isValidClass } from "@/lib/academics";
import AcademicsShell from "@/components/academics/AcademicsShell";

export const dynamic = "force-dynamic";

const t = {
  en: { cls: "Class", back: "← All classes", empty: "Subjects for this class will be added soon." },
  te: { cls: "తరగతి", back: "← అన్ని తరగతులు", empty: "ఈ తరగతి సబ్జెక్టులు త్వరలో జోడించబడతాయి." },
} as const;

export default async function ClassPage({
  params,
}: {
  params: Promise<{ locale: string; classNo: string }>;
}) {
  const { locale, classNo: raw } = await params;
  const classNo = Number(raw);
  if (!isValidClass(classNo)) notFound();

  const L = locale === "te" ? t.te : t.en;
  const subjects = await getSubjectsForClass(classNo);

  return (
    <AcademicsShell
      title={`${L.cls} ${classNo}`}
      isTe={locale === "te"}
      backHref={`/${locale}/academics`}
      backLabel={L.back}
    >
      {subjects.length === 0 ? (
        <p className="text-gray-700">{L.empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <li key={s.id}>
              <Link
                href={`/${locale}/academics/${classNo}/${s.id}`}
                className="block rounded-xl border border-gray-200 bg-white p-5 text-lg font-medium leading-relaxed text-primary shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
              >
                {locale === "te" ? s.nameTe : s.nameEn}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AcademicsShell>
  );
}