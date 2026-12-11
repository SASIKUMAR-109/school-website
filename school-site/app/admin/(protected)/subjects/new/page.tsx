import SubjectForm from "@/components/admin/SubjectForm";

export default function NewSubjectPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Add subject</h1>
      <SubjectForm />
    </div>
  );
}