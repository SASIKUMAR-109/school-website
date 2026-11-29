"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";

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