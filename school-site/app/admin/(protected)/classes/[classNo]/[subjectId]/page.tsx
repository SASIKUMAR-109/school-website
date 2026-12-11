import Link from "next/link";
import { notFound } from "next/navigation";
import ResourceForm from "@/components/admin/ResourceForm";
import {
  getResourcesForAdmin,
  getSubjectForAdmin,
  getTickedSubjectIds,
  isValidClass,
} from "@/lib/academics";
import { ALLOWED_HOSTS } from "@/lib/resource-hosts";
import { archiveResource, restoreResource } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminResourcesPage({
  params,
  searchParams,
}: {
  params: Promise<{ classNo: string; subjectId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { classNo: c, subjectId: s } = await params;
  const { error } = await searchParams;
  const classNo = Number(c);
  const subjectId = Number(s);
  if (!isValidClass(classNo) || !Number.isInteger(subjectId)) notFound();

  const [subject, ticked, resources] = await Promise.all([
    getSubjectForAdmin(subjectId),
    getTickedSubjectIds(classNo),
    getResourcesForAdmin(classNo, subjectId),
  ]);
  if (!subject || !ticked.includes(subjectId)) notFound();

  return (
    <div className="space-y-6">
      <Link href={`/admin/classes/${classNo}`} className="underline">
        ← Class {classNo}
      </Link>
      <h1 className="text-2xl font-semibold">
        Class {classNo}: {subject.nameEn}
      </h1>

      {error === "exists" && (
        <p role="alert" className="text-red-600">
          A published textbook already exists. Archive it before restoring this one.
        </p>
      )}

      {resources.length === 0 ? (
        <p>No resources yet.</p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="py-2">Type</th>
              <th>Title</th>
              <th>Link</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {resources.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="py-2">{r.kind}</td>
                <td>
                  <div>{r.titleEn}</div>
                  <div className="text-gray-500 leading-relaxed">{r.titleTe}</div>
                </td>
                <td>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">
                    Open
                  </a>
                </td>
                <td>{r.status}</td>
                <td>
                  <form action={r.status === "published" ? archiveResource : restoreResource}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="classNo" value={classNo} />
                    <input type="hidden" name="subjectId" value={subjectId} />
                    <button type="submit" className="underline">
                      {r.status === "published" ? "Archive" : "Restore"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 className="text-xl">Add resource</h2>
      <p className="text-sm text-gray-600">
        Allowed sites: {ALLOWED_HOSTS.join(", ")}
      </p>
      <ResourceForm key={resources.length} classNo={classNo} subjectId={subjectId} />
    </div>
  );
}