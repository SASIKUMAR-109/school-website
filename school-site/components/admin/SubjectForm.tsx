"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveSubject, type SubjectFormState } from "@/app/admin/(protected)/subjects/actions";

type Props = {
  subject?: { id: number; nameEn: string; nameTe: string; sortOrder: number };
};

export default function SubjectForm({ subject }: Props) {
  const [state, formAction, pending] = useActionState<SubjectFormState, FormData>(
    saveSubject,
    {}
  );

  const v = state.values;
  const nameEn = v?.nameEn ?? subject?.nameEn ?? "";
  const nameTe = v?.nameTe ?? subject?.nameTe ?? "";
  const sortOrder = v?.sortOrder ?? String(subject?.sortOrder ?? 0);

  const input = "w-full rounded border border-gray-300 px-3 py-2";

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      {subject && <input type="hidden" name="id" value={subject.id} />}

      <div>
        <label htmlFor="nameEn" className="block mb-1 font-medium">
          Name (English)
        </label>
        <input id="nameEn" name="nameEn" defaultValue={nameEn} required maxLength={100} className={input} />
      </div>

      <div>
        <label htmlFor="nameTe" className="block mb-1 font-medium">
          Name (Telugu)
        </label>
        <input id="nameTe" name="nameTe" defaultValue={nameTe} required maxLength={100} className={input} />
      </div>

      <div>
        <label htmlFor="sortOrder" className="block mb-1 font-medium">
          Sort order
        </label>
        <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={sortOrder} className={input} />
      </div>

      {state.error && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
          {pending ? "Saving..." : "Save"}
        </button>
        <Link href="/admin/subjects" className="px-4 py-2">
          Cancel
        </Link>
      </div>
    </form>
  );
}