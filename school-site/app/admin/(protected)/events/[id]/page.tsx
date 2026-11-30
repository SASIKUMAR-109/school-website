import Link from "next/link";
import { notFound } from "next/navigation";
import EventForm from "@/components/admin/EventForm";
import { getEventById } from "@/lib/events";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) notFound();

  const event = await getEventById(eventId);
  if (!event) notFound();

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link href="/admin/events" className="text-sm font-semibold text-primary hover:underline">
        ← Back to events
      </Link>
      <h1 className="mb-6 mt-4 text-2xl font-bold text-primary">Edit event</h1>
      <EventForm event={event} />
    </main>
  );
}