import Link from "next/link";
import { notFound } from "next/navigation";
import ClassSubjectsForm from "@/components/admin/ClassSubjectsForm";
import { getAllSubjects, getTickedSubjectIds, isValidClass } from "@/lib/academics";
import { siteInfo } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function AdminClassPage({
  params,
}: {
  params: Promise<{ classNo: string }>;
}) {
  const { classNo: raw } = await params;
  const classNo = Number(raw);
  if (!isValidClass(classNo)) notFound();

  const [all, tickedIds] = await Promise.all([
    getAllSubjects(),
    getTickedSubjectIds(classNo),
  ]);
  const subjects = all.filter((s) => s.status === "published");
  const classes = Array.from({ length: siteInfo.highestClass }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Class subjects</h1>

      <nav className="flex flex-wrap gap-2">
        {classes.map((c) => (
          <Link
            key={c}
            href={`/admin/classes/${c}`}
            className={`rounded border px-3 py-1 ${
              c === classNo ? "bg-black text-white" : ""
            }`}
          >
            Class {c}
          </Link>
        ))}
      </nav>

      <h2 className="text-xl">Class {classNo}</h2>
      <ClassSubjectsForm
        key={classNo}
        classNo={classNo}
        subjects={subjects}
        tickedIds={tickedIds}
      />
    </div>
  );
}