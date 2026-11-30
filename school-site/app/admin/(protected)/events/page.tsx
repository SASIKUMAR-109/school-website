import Link from "next/link";
import { getAllEventsForAdmin } from "@/lib/events";
import { setEventStatus } from "./actions";

export default async function AdminEventsPage() {
  const events = await getAllEventsForAdmin();

  return (
    <main className="px-4 py-8 lg:px-6">
      <Link href="/admin" className="text-sm font-semibold text-primary hover:underline">
        ← Back to dashboard
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary">Events</h1>
        <Link
          href="/admin/events/new"
          className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900"
        >
          Add event
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="mt-6 text-text-muted">No events yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-primary/10 rounded-2xl border border-primary/10 bg-surface shadow-sm">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div className="min-w-0">
                <p className="font-bold text-primary">{event.title_en}</p>
                <p className="text-sm text-text-muted">{event.title_te}</p>
                <p className="text-sm text-text-muted">{event.event_date ?? "—"}</p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={
                    event.status === "published"
                      ? "rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800"
                      : "rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold text-gray-700"
                  }
                >
                  {event.status}
                </span>
                <Link
                  href={`/admin/events/${event.id}`}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Edit
                </Link>
                <form action={setEventStatus}>
                  <input type="hidden" name="id" value={event.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={event.status === "published" ? "archived" : "published"}
                  />
                  <button
                    type="submit"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {event.status === "published" ? "Archive" : "Restore"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}