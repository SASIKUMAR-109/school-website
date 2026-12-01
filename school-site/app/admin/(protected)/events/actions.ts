"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createHash } from "crypto";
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

type FormState = { error?: string; values?: Record<string, string> };

export async function saveEvent(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    throw new Error("Unauthorized");
  }

  const get = (key: string) => String(formData.get(key) ?? "").trim();

  const idRaw = get("id");
  const titleEn = get("title_en");
  const titleTe = get("title_te");
  const altEn = get("image_alt_en");
  const altTe = get("image_alt_te");
  const imageUrl = get("image_url");
  const date = get("event_date");
  const icon = get("icon");
  const sortRaw = get("sort_order");
  const sortOrder = Number(sortRaw || "0");

  // sent back with any error, so the form keeps what was typed
  const values = {
    title_en: titleEn, title_te: titleTe, image_alt_en: altEn, image_alt_te: altTe,
    image_url: imageUrl, event_date: date, icon, sort_order: sortRaw,
  };
  const fail = (error: string): FormState => ({ error, values });

  let id: number | null = null;
  if (idRaw) {
    id = Number(idRaw);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid event id");
  }

  if (titleEn.length < 1 || titleEn.length > 100) return fail("English title is required (max 100 characters).");
  if (titleTe.length < 1 || titleTe.length > 100) return fail("Telugu title is required (max 100 characters).");
  if (altEn.length < 1 || altEn.length > 200) return fail("English image description is required (max 200 characters).");
  if (altTe.length < 1 || altTe.length > 200) return fail("Telugu image description is required (max 200 characters).");
 let okCloud = false;
    try {
      const u = new URL(imageUrl);
      okCloud =
        u.protocol === "https:" &&
        u.hostname === "res.cloudinary.com" &&
        u.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/`);
    } catch {}
    const okLocal = imageUrl.startsWith("/") && !imageUrl.startsWith("//");
    if (!okLocal && !okCloud) {
      return fail("Image must be uploaded here or be a file in /public.");
    }
  if (date) {
    const parsed = new Date(date);
    const isReal =
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === date;
    if (!isReal) return fail("Date is not valid.");
  }
  if (icon && !(EVENT_ICON_KEYS as readonly string[]).includes(icon)) return fail("Icon is not valid.");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999) return fail("Sort order must be a whole number from 0 to 999.");

  if (id) {
    await sql`
      UPDATE events SET
        title_en = ${titleEn}, title_te = ${titleTe}, image_url = ${imageUrl},
        image_alt_en = ${altEn}, image_alt_te = ${altTe},
        event_date = ${date || null}, icon = ${icon || null},
        sort_order = ${sortOrder}, updated_at = now()
      WHERE id = ${id}
    `;
  } else {
    await sql`
      INSERT INTO events
        (title_en, title_te, image_url, image_alt_en, image_alt_te, event_date, icon, sort_order)
      VALUES
        (${titleEn}, ${titleTe}, ${imageUrl}, ${altEn}, ${altTe},
         ${date || null}, ${icon || null}, ${sortOrder})
    `;
  }

  revalidatePath("/en/events");
  revalidatePath("/te/events");
  revalidatePath("/admin/events");
  redirect("/admin/events");
}

export async function getUploadSignature() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");

  const apiSecret = process.env.CLOUDINARY_API_SECRET!;
  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string | number> = {
    allowed_formats: "jpg,png,webp",
    folder: "events",
    timestamp,
  };
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  const signature = createHash("sha1").update(toSign + apiSecret).digest("hex");

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    timestamp,
    folder: "events",
    allowedFormats: "jpg,png,webp",
    signature,
  };
}