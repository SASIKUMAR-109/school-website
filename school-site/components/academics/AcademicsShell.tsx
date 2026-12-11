import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  isTe: boolean;
  backHref?: string;
  backLabel?: string;
  children: ReactNode;
};

export default function AcademicsShell({ title, isTe, backHref, backLabel, children }: Props) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      {backHref && (
        <Link
          href={backHref}
          className="mb-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          {backLabel}
        </Link>
      )}
      <h1
        className={`text-3xl font-bold text-primary md:text-4xl ${
          isTe ? "leading-[1.4]" : "leading-snug"
        }`}
      >
        {title}
      </h1>
      <span aria-hidden="true" className="mt-3 block h-1 w-12 rounded-full bg-accent" />
      <div className="mt-8">{children}</div>
    </section>
  );
}