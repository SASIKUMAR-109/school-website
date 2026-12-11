import { notFound } from "next/navigation";
import SubjectForm from "@/components/admin/SubjectForm";
import { getSubjectForAdmin } from "@/lib/academics";

export default async function EditSubjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const subject = await getSubjectForAdmin(Number(id));
  if (!subject) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit subject</h1>
      <SubjectForm subject={subject} />
    </div>
  );
}