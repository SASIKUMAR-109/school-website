"use client";

import { useActionState, useState } from "react";
import { saveEvent, getUploadSignature } from "@/app/admin/(protected)/events/actions";
import { EVENT_ICON_KEYS } from "@/lib/event-icons";
import type { AdminEventRow } from "@/lib/events";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30";
const labelClass = "mb-1 block text-sm font-medium text-gray-700";

export default function EventForm({ event }: { event?: AdminEventRow }) {
  const [state, formAction, pending] = useActionState(saveEvent, {});

  const v = (key: string, initial: string | number | null | undefined) =>
    state.values?.[key] ?? String(initial ?? "");

  const [imageUrl, setImageUrl] = useState(v("image_url", event?.image_url));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setUploadError("Use a JPG, PNG or WebP image under 5 MB.");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const s = await getUploadSignature();
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", s.apiKey);
      body.append("timestamp", String(s.timestamp));
      body.append("folder", s.folder);
      body.append("allowed_formats", s.allowedFormats);
      body.append("signature", s.signature);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`,
        { method: "POST", body }
      );
      const data = await res.json();
      if (!res.ok || !data.secure_url) throw new Error("upload");
      setImageUrl(data.secure_url);
    } catch {
      setUploadError("Upload failed. Try again.");
    }
    setUploading(false);
  }

  return (
    <form action={formAction} className="space-y-4 rounded-2xl bg-white p-6 shadow">
      <input type="hidden" name="id" value={event?.id ?? ""} />

      <div>
        <label htmlFor="title_en" className={labelClass}>Title (English)</label>
        <input
          id="title_en" name="title_en" required maxLength={100}
          defaultValue={v("title_en", event?.title_en)} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="title_te" className={labelClass}>Title (Telugu)</label>
        <input
          id="title_te" name="title_te" required maxLength={100}
          defaultValue={v("title_te", event?.title_te)} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="image_file" className={labelClass}>Photo (JPG, PNG or WebP, max 5 MB)</label>
        <input
          id="image_file" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={handleFile} className={inputClass}
        />
        <input type="hidden" name="image_url" value={imageUrl} />
        {uploading && <p className="mt-1 text-sm text-gray-600">Uploading...</p>}
        {uploadError && (
          <p role="alert" className="mt-1 text-sm text-red-600">{uploadError}</p>
        )}
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="Preview" className="mt-2 h-32 rounded-lg object-cover" />
        )}
      </div>

      <div>
        <label htmlFor="image_alt_en" className={labelClass}>Image description (English)</label>
        <input
          id="image_alt_en" name="image_alt_en" required maxLength={200}
          defaultValue={v("image_alt_en", event?.image_alt_en)} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="image_alt_te" className={labelClass}>Image description (Telugu)</label>
        <input
          id="image_alt_te" name="image_alt_te" required maxLength={200}
          defaultValue={v("image_alt_te", event?.image_alt_te)} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="event_date" className={labelClass}>Date (optional)</label>
        <input
          id="event_date" name="event_date" type="date"
          defaultValue={v("event_date", event?.event_date)} className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="icon" className={labelClass}>Icon (optional)</label>
        <select
          id="icon" name="icon"
          defaultValue={v("icon", event?.icon)} className={inputClass}
        >
          <option value="">None</option>
          {EVENT_ICON_KEYS.map((key) => (
            <option key={key} value={key}>{key}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="sort_order" className={labelClass}>Sort order (0 to 999)</label>
        <input
          id="sort_order" name="sort_order" type="number" min={0} max={999}
          defaultValue={v("sort_order", event?.sort_order ?? 0)} className={inputClass}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending || uploading}
        className="w-full rounded-lg bg-green-800 py-2 font-semibold text-white hover:bg-green-900 disabled:opacity-60"
      >
        {pending ? "Saving..." : event ? "Save changes" : "Save event"}
      </button>
    </form>
  );
}