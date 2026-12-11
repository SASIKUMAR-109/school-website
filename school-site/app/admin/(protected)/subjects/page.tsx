import Link from "next/link";
import { getAllSubjects } from "@/lib/academics";
import { archiveSubject, restoreSubject } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminSubjectsPage() {
  const subjects = await getAllSubjects();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Subjects</h1>
        <Link href="/admin/subjects/new" className="rounded bg-black px-4 py-2 text-white">
          Add subject
        </Link>
      </div>

      {subjects.length === 0 ? (
        <p>No subjects yet.</p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="py-2">Order</th>
              <th>English</th>
              <th>Telugu</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s) => (
              <tr key={s.id} className="border-b">
                <td className="py-2">{s.sortOrder}</td>
                <td>{s.nameEn}</td>
                <td className="leading-relaxed">{s.nameTe}</td>
                <td>{s.status}</td>
                <td className="flex gap-3 py-2">
                  <Link href={`/admin/subjects/${s.id}/edit`} className="underline">
                    Edit
                  </Link>
                  <form action={s.status === "published" ? archiveSubject : restoreSubject}>
                    <input type="hidden" name="id" value={s.id} />
                    <button type="submit" className="underline">
                      {s.status === "published" ? "Archive" : "Restore"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}