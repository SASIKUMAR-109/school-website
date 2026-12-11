"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  saveClassSubjects,
  type ClassSubjectsState,
} from "@/app/admin/(protected)/classes/actions";

type Props = {
  classNo: number;
  subjects: { id: number; nameEn: string; nameTe: string }[];
  tickedIds: number[];
};

export default function ClassSubjectsForm({ classNo, subjects, tickedIds }: Props) {
  const [state, formAction, pending] = useActionState<ClassSubjectsState, FormData>(
    saveClassSubjects,
    {}
  );
  const [checked, setChecked] = useState<Set<number>>(new Set(tickedIds));

  function toggle(id: number) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <input type="hidden" name="classNo" value={classNo} />

      <ul className="space-y-2">
  {subjects.map((s) => (
    <li key={s.id} className="flex items-center gap-3">
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          name="subjectId"
          value={s.id}
          checked={checked.has(s.id)}
          onChange={() => toggle(s.id)}
        />
        <span>{s.nameEn}</span>
        <span className="text-gray-500 leading-relaxed">{s.nameTe}</span>
      </label>
      {tickedIds.includes(s.id) && (
        <Link href={`/admin/classes/${classNo}/${s.id}`} className="ml-auto underline">
          Resources
        </Link>
      )}
    </li>
  ))}
</ul>

      {state.error && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && !pending && <p className="text-green-700">Saved.</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}