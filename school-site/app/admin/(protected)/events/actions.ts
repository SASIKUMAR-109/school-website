"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { redirect } from "next/navigation";
import { EVENT_ICON_KEYS } from "@/lib/event-icons";

export async function setEventStatus(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
    throw new Error("Unauthorized");
    }
    const id = Number(formData.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Invalid event id");
    }
    const status = formData.get("status");
    if (status !== "published" && status !== "archived") { 
        throw new Error("Invalid status"); 
    }
    await sql`UPDATE events SET status = ${status}, updated_at = now() WHERE id = ${id}`;
    revalidatePath("/en/events");
    revalidatePath("/te/events");
    revalidatePath("/admin/events");

}

type FormState = { error?: string };

export async function saveEvent(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  // 1. session check
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2. read and trim
  const get = (key: string) => String(formData.get(key) ?? "").trim();

  const titleEn = get("title_en");
  const titleTe = get("title_te");
  const altEn = get("image_alt_en");
  const altTe = get("image_alt_te");
  const imageUrl = get("image_url");
  const date = get("event_date");
  const icon = get("icon");
  const sortOrder = Number(get("sort_order") || "0");


  if (titleEn.length < 1 || titleEn.length > 100) {
    return { error: "English title is required (max 100 characters)." };
  }
  if (titleTe.length < 1 || titleTe.length > 100) {
    return { error: "Telugu title is required (max 100 characters)." };
  }
  if (altEn.length < 1 || altEn.length > 200) {
    return { error: "English image description is required (max 200 characters)." };
  }
  if (altTe.length < 1 || altTe.length > 200) {
    return { error: "Telugu image description is required (max 200 characters)." };
  }
  if (!imageUrl.startsWith("/") || imageUrl.startsWith("//")) {
    return { error: "Image path must start with a single /" };
  }
  if (date) {
    const looksRight = /^\d{4}-\d{2}-\d{2}$/.test(date);
    const parsed = new Date(date);
    const isReal =
      looksRight &&
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === date;
    if (!isReal) {
      return { error: "Date is not valid." };
    }
  }
  if (icon && !(EVENT_ICON_KEYS as readonly string[]).includes(icon)) {
    return { error: "Icon is not valid." };
  }
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999) {
    return { error: "Sort order must be a whole number from 0 to 999." };
  }

 
  await sql`
    INSERT INTO events
      (title_en, title_te, image_url, image_alt_en, image_alt_te, event_date, icon, sort_order)
    VALUES
      (${titleEn}, ${titleTe}, ${imageUrl}, ${altEn}, ${altTe},
       ${date || null}, ${icon || null}, ${sortOrder})
  `;


  revalidatePath("/en/events");
  revalidatePath("/te/events");
  revalidatePath("/admin/events");

 
  redirect("/admin/events");
}