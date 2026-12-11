"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isValidClass } from "@/lib/academics";

export type ClassSubjectsState = { error?: string; ok?: boolean };

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");
}

export async function saveClassSubjects(
  _prev: ClassSubjectsState,
  formData: FormData
): Promise<ClassSubjectsState> {
  await requireAdmin();

  const classNo = Number(formData.get("classNo"));
  if (!isValidClass(classNo)) return { error: "Invalid class." };

  const requested = [
    ...new Set(
      formData
        .getAll("subjectId")
        .map(Number)
        .filter((n) => Number.isInteger(n))
    ),
  ];

  try {
    // keep only published subjects, in the same order the form shows them
    const valid = await sql`
      SELECT id FROM subjects
      WHERE id = ANY(${requested}::int[]) AND status = 'published'
      ORDER BY sort_order, id
    `;
    const ids = valid.map((r) => r.id as number);

    // block removing a subject that still has resources (archived ones count too)
    const blocked = await sql`
      SELECT s.name_en
      FROM class_subjects cs
      JOIN subjects s ON s.id = cs.subject_id
      WHERE cs.class_no = ${classNo}
        AND s.status = 'published'
        AND cs.subject_id <> ALL(${ids}::int[])
        AND EXISTS (
          SELECT 1 FROM resources r
          WHERE r.class_no = cs.class_no AND r.subject_id = cs.subject_id
        )
    `;
    if (blocked.length > 0) {
      const names = blocked.map((r) => r.name_en).join(", ");
      return {
        error: `Can't remove: ${names}. It still has resources for this class. Archive or remove those resources first.`,
      };
    }

    await sql.transaction([
      sql`
        DELETE FROM class_subjects
        WHERE class_no = ${classNo}
          AND subject_id <> ALL(${ids}::int[])
          AND subject_id IN (SELECT id FROM subjects WHERE status = 'published')
      `,
      ...ids.map(
        (id, i) => sql`
          INSERT INTO class_subjects (class_no, subject_id, sort_order)
          VALUES (${classNo}, ${id}, ${i + 1})
          ON CONFLICT (class_no, subject_id)
          DO UPDATE SET sort_order = EXCLUDED.sort_order
        `
      ),
    ]);
  } catch (err) {
    console.error("saveClassSubjects failed:", err);
    return { error: "Could not save. Please try again." };
  }

  revalidatePath("/admin/classes");
  revalidatePath("/", "layout"); // refreshes the public pages for every language
  return { ok: true };
}