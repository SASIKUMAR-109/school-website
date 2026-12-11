"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { auth } from "@/lib/auth";

export type SubjectFormState = {
  error?: string;
  values?: { nameEn: string; nameTe: string; sortOrder: string };
};

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");
  return session;
}

function refresh() {
  revalidatePath("/admin/subjects");
  revalidatePath("/academics");
}

export async function saveSubject(
  _prev: SubjectFormState,
  formData: FormData
): Promise<SubjectFormState> {
  await requireAdmin();

  const idRaw = String(formData.get("id") ?? "").trim();
  const nameEn = String(formData.get("nameEn") ?? "").trim();
  const nameTe = String(formData.get("nameTe") ?? "").trim();
  const sortOrderRaw = String(formData.get("sortOrder") ?? "0").trim();
  const values = { nameEn, nameTe, sortOrder: sortOrderRaw };

  if (!nameEn || !nameTe) {
    return { error: "Both English and Telugu names are required.", values };
  }
  if (nameEn.length > 100 || nameTe.length > 100) {
    return { error: "Names must be 100 characters or fewer.", values };
  }
  const sortOrder = Number(sortOrderRaw);
  if (!Number.isInteger(sortOrder) || sortOrder < 0) {
    return { error: "Sort order must be a whole number (0 or more).", values };
  }

  try {
    if (idRaw) {
      const id = Number(idRaw);
      if (!Number.isInteger(id)) return { error: "Invalid subject.", values };
      await sql`
        UPDATE subjects
        SET name_en = ${nameEn}, name_te = ${nameTe},
            sort_order = ${sortOrder}, updated_at = now()
        WHERE id = ${id}
      `;
    } else {
      await sql`
        INSERT INTO subjects (name_en, name_te, sort_order)
        VALUES (${nameEn}, ${nameTe}, ${sortOrder})
      `;
    }
  } catch (err: any) {
    if (err?.code === "23505") {
      return { error: `A subject named "${nameEn}" already exists.`, values };
    }
    console.error("saveSubject failed:", err);
    return { error: "Could not save. Please try again.", values };
  }

  refresh();
  redirect("/admin/subjects"); // outside try/catch on purpose
}

export async function archiveSubject(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await sql`
    UPDATE subjects SET status = 'archived', updated_at = now()
    WHERE id = ${id}
  `;
  refresh();
}

export async function restoreSubject(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await sql`
    UPDATE subjects SET status = 'published', updated_at = now()
    WHERE id = ${id}
  `;
  refresh();
}