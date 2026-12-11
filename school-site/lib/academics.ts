import { sql } from "./db";
import { siteInfo } from "./site";

export type Subject = {
  id: number;
  nameEn: string;
  nameTe: string;
  sortOrder: number;
};

export type Resource = {
  id: number;
  classNo: number;
  subjectId: number;
  kind: "textbook" | "notes";
  medium: "english" | "telugu";
  titleEn: string;
  titleTe: string;
  url: string;
};

export function isValidClass(classNo: number): boolean {
  return Number.isInteger(classNo) && classNo >= 1 && classNo <= siteInfo.highestClass;
}

export async function getSubjectsForClass(classNo: number): Promise<Subject[]> {
  if (!isValidClass(classNo)) return [];

  const rows = await sql`
    SELECT s.id, s.name_en, s.name_te, cs.sort_order
    FROM class_subjects cs
    JOIN subjects s ON s.id = cs.subject_id
    WHERE cs.class_no = ${classNo}
      AND s.status = 'published'
    ORDER BY cs.sort_order, s.id
  `;

  return rows.map((r) => ({
    id: r.id,
    nameEn: r.name_en,
    nameTe: r.name_te,
    sortOrder: r.sort_order,
  }));
}

export async function getSubjectById(id: number): Promise<Subject | null> {
  if (!Number.isInteger(id)) return null;

  const rows = await sql`
    SELECT id, name_en, name_te, sort_order
    FROM subjects
    WHERE id = ${id} AND status = 'published'
  `;

  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    nameEn: r.name_en,
    nameTe: r.name_te,
    sortOrder: r.sort_order,
  };
}

export async function getResourcesForSubject(
  classNo: number,
  subjectId: number
): Promise<Resource[]> {
  if (!isValidClass(classNo) || !Number.isInteger(subjectId)) return [];

  const rows = await sql`
    SELECT id, class_no, subject_id, kind, medium, title_en, title_te, url
    FROM resources
    WHERE class_no = ${classNo}
      AND subject_id = ${subjectId}
      AND status = 'published'
    ORDER BY CASE kind WHEN 'textbook' THEN 0 ELSE 1 END, id
  `;

  return rows.map((r) => ({
    id: r.id,
    classNo: r.class_no,
    subjectId: r.subject_id,
    kind: r.kind,
    medium: r.medium,
    titleEn: r.title_en,
    titleTe: r.title_te,
    url: r.url,
  }));
}
export type AdminSubject = Subject & {
  status: "published" | "archived";
};

export async function getAllSubjects(): Promise<AdminSubject[]> {
  const rows = await sql`
    SELECT id, name_en, name_te, sort_order, status
    FROM subjects
    ORDER BY status DESC, sort_order, id
  `;

  return rows.map((r) => ({
    id: r.id,
    nameEn: r.name_en,
    nameTe: r.name_te,
    sortOrder: r.sort_order,
    status: r.status,
  }));
}

export async function getSubjectForAdmin(id: number): Promise<AdminSubject | null> {
  if (!Number.isInteger(id)) return null;

  const rows = await sql`
    SELECT id, name_en, name_te, sort_order, status
    FROM subjects
    WHERE id = ${id}
  `;

  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    nameEn: r.name_en,
    nameTe: r.name_te,
    sortOrder: r.sort_order,
    status: r.status,
  };
}
export async function getTickedSubjectIds(classNo: number): Promise<number[]> {
  if (!isValidClass(classNo)) return [];

  const rows = await sql`
    SELECT subject_id FROM class_subjects WHERE class_no = ${classNo}
  `;
  return rows.map((r) => r.subject_id as number);
}

export type AdminResource = Resource & { status: "published" | "archived" };

export async function getResourcesForAdmin(
  classNo: number,
  subjectId: number
): Promise<AdminResource[]> {
  if (!isValidClass(classNo) || !Number.isInteger(subjectId)) return [];

  const rows = await sql`
    SELECT id, class_no, subject_id, kind, medium, title_en, title_te, url, status
    FROM resources
    WHERE class_no = ${classNo} AND subject_id = ${subjectId}
    ORDER BY status DESC, CASE kind WHEN 'textbook' THEN 0 ELSE 1 END, id
  `;

  return rows.map((r) => ({
    id: r.id,
    classNo: r.class_no,
    subjectId: r.subject_id,
    kind: r.kind,
    medium: r.medium,
    titleEn: r.title_en,
    titleTe: r.title_te,
    url: r.url,
    status: r.status,
  }));
}