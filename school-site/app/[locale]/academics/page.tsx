import Link from "next/link";
import { siteInfo } from "@/lib/site";
import AcademicsShell from "@/components/academics/AcademicsShell";

export const dynamic = "force-dynamic";

const t = {
  en: { title: "Academics", intro: "Choose a class to see its subjects and official textbooks.", cls: "Class" },
  te: { title: "విద్యా విభాగం", intro: "తరగతిని ఎంచుకుని సబ్జెక్టులు, అధికారిక పాఠ్యపుస్తకాలు చూడండి.", cls: "తరగతి" },
} as const;

export default async function AcademicsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const L = locale === "te" ? t.te : t.en;
  const classes = Array.from({ length: siteInfo.highestClass }, (_, i) => i + 1);

   return (
    <AcademicsShell title={L.title} isTe={locale === "te"}>
      <p className="mb-8 max-w-2xl leading-relaxed text-gray-700">{L.intro}</p>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {classes.map((c) => (
          <li key={c}>
            <Link
              href={`/${locale}/academics/${c}`}
              className="block rounded-xl border border-gray-200 bg-white p-6 text-center text-xl font-semibold text-primary shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
            >
              {L.cls} {c}
            </Link>
          </li>
        ))}
      </ul>
    </AcademicsShell>
  );
}