import { sql } from "./db";

export type EventRow = {
  id: number;
  title_en: string;
  title_te: string;
  image_url: string;
  image_alt_en: string;
  image_alt_te: string;
  event_date: string | null;
  icon: string | null;
  category: string | null;
};
export type AdminEventRow = EventRow & { status: "published" | "archived"; sort_order: number }

export async function getPublishedEvents() {
  return (await sql`
  SELECT id, title_en, title_te, image_url, image_alt_en, image_alt_te,
         event_date::text AS event_date, icon, category
  FROM events
  WHERE status = 'published'
  ORDER BY sort_order, created_at DESC
`) as EventRow[];
}

export async function getAllEventsForAdmin() {
  return (await sql`
  SELECT id, title_en, title_te, image_url, image_alt_en, image_alt_te,
         event_date::text AS event_date, icon, category, status, sort_order 
  FROM events
  ORDER BY sort_order, created_at DESC
`) as AdminEventRow[];
}

export async function getEventById(id: number) {
  const rows = (await sql`
    SELECT id, title_en, title_te, image_url, image_alt_en, image_alt_te,
           event_date::text AS event_date, icon, category, status, sort_order
    FROM events
    WHERE id = ${id}
  `) as AdminEventRow[];
  return rows[0] ?? null;
}