import Link from "next/link";
import EventForm from "@/components/admin/EventForm";

export default function NewEventPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link href="/admin/events" className="text-sm font-semibold text-primary hover:underline">
        ← Back to events
      </Link>
      <h1 className="mb-6 mt-4 text-2xl font-bold text-primary">Add event</h1>
      <EventForm />
    </main>
  );
}