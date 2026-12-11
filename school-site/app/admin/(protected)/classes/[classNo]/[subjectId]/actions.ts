"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isValidClass } from "@/lib/academics";
import { checkResourceUrl } from "@/lib/resource-hosts";

export type ResourceFormState = {
  error?: string;
  values?: { kind: string; titleEn: string; titleTe: string; url: string };
};

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");
}

function refresh(classNo: number, subjectId: number) {
  revalidatePath(`/admin/classes/${classNo}/${subjectId}`);
  revalidatePath("/", "layout");
}

export async function saveResource(
  _prev: ResourceFormState,
  formData: FormData
): Promise<ResourceFormState> {
  await requireAdmin();

  const classNo = Number(formData.get("classNo"));
  const subjectId = Number(formData.get("subjectId"));
  const kind = String(formData.get("kind") ?? "");
  const titleEn = String(formData.get("titleEn") ?? "").trim();
  const titleTe = String(formData.get("titleTe") ?? "").trim();
  const urlRaw = String(formData.get("url") ?? "").trim();
  const values = { kind, titleEn, titleTe, url: urlRaw };

  if (!isValidClass(classNo) || !Number.isInteger(subjectId)) {
    return { error: "Invalid class or subject.", values };
  }
  if (kind !== "textbook" && kind !== "notes") {
    return { error: "Choose a type.", values };
  }
  if (!titleEn || !titleTe) {
    return { error: "Both English and Telugu titles are required.", values };
  }
  if (titleEn.length > 200 || titleTe.length > 200) {
    return { error: "Titles must be 200 characters or fewer.", values };
  }

  const checked = checkResourceUrl(urlRaw);
  if (!checked.ok) return { error: checked.error, values };

  try {
    await sql`
      INSERT INTO resources (class_no, subject_id, kind, medium, title_en, title_te, url)
      VALUES (${classNo}, ${subjectId}, ${kind}, 'english', ${titleEn}, ${titleTe}, ${checked.url})
    `;
  } catch (err: any) {
    if (err?.code === "23505") {
      return {
        error: "A published textbook already exists for this class and subject. Archive it first.",
        values,
      };
    }
    if (err?.code === "23503") {
      return { error: "This subject is not ticked for this class.", values };
    }
    console.error("saveResource failed:", err);
    return { error: "Could not save. Please try again.", values };
  }

  refresh(classNo, subjectId);
  redirect(`/admin/classes/${classNo}/${subjectId}`);
}

export async function archiveResource(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const classNo = Number(formData.get("classNo"));
  const subjectId = Number(formData.get("subjectId"));
  if (!Number.isInteger(id)) return;

  await sql`
    UPDATE resources SET status = 'archived', updated_at = now() WHERE id = ${id}
  `;
  refresh(classNo, subjectId);
}

export async function restoreResource(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const classNo = Number(formData.get("classNo"));
  const subjectId = Number(formData.get("subjectId"));
  if (!Number.isInteger(id)) return;

  try {
    await sql`
      UPDATE resources SET status = 'published', updated_at = now() WHERE id = ${id}
    `;
  } catch (err: any) {
    if (err?.code === "23505") {
      redirect(`/admin/classes/${classNo}/${subjectId}?error=exists`);
    }
    throw err;
  }
  refresh(classNo, subjectId);
}