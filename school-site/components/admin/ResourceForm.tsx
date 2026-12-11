"use client";

import { useActionState } from "react";
import {
  saveResource,
  type ResourceFormState,
} from "@/app/admin/(protected)/classes/[classNo]/[subjectId]/actions";

export default function ResourceForm({
  classNo,
  subjectId,
}: {
  classNo: number;
  subjectId: number;
}) {
  const [state, formAction, pending] = useActionState<ResourceFormState, FormData>(
    saveResource,
    {}
  );
  const v = state.values;
  const input = "w-full rounded border border-gray-300 px-3 py-2";

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <input type="hidden" name="classNo" value={classNo} />
      <input type="hidden" name="subjectId" value={subjectId} />

      <div>
        <label htmlFor="kind" className="block mb-1 font-medium">Type</label>
        <select id="kind" name="kind" defaultValue={v?.kind ?? "textbook"} className={input}>
          <option value="textbook">Textbook</option>
          <option value="notes">Notes</option>
        </select>
      </div>

      <div>
        <label htmlFor="titleEn" className="block mb-1 font-medium">Title (English)</label>
        <input id="titleEn" name="titleEn" defaultValue={v?.titleEn ?? ""} required maxLength={200} className={input} />
      </div>

      <div>
        <label htmlFor="titleTe" className="block mb-1 font-medium">Title (Telugu)</label>
        <input id="titleTe" name="titleTe" defaultValue={v?.titleTe ?? ""} required maxLength={200} className={input} />
      </div>

      <div>
        <label htmlFor="url" className="block mb-1 font-medium">Official link (https)</label>
        <input id="url" name="url" type="url" defaultValue={v?.url ?? ""} required className={input} />
      </div>

      {state.error && (
        <p role="alert" className="text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Saving..." : "Add resource"}
      </button>
    </form>
  );
}