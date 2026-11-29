import LogoutButton from "@/components/admin/LogoutButton";
import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-primary">Admin dashboard</h1>
        <LogoutButton />
      </div>

      <nav className="mt-8 grid gap-4">
        <Link
          href="/admin/events"
          className="rounded-2xl border border-primary/10 bg-surface p-5 font-semibold text-primary shadow-sm hover:bg-surface-alt"
        >
          Manage events
        </Link>
      </nav>
    </main>
  );
}