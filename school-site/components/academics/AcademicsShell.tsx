import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type Crumb = { label: string; href?: string };

type Props = {
  title: string;
  isTe: boolean;
  backHref?: string;
  backLabel?: string;
  crumbs?: Crumb[];
  children: ReactNode;
};

export default function AcademicsShell({
  title,
  isTe,
  backHref,
  backLabel,
  crumbs,
  children,
}: Props) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      {(backHref || (crumbs && crumbs.length > 0)) && (
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          {backHref && (
            <Link
              href={backHref}
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/20 bg-surface px-4 py-2 text-sm font-semibold text-primary shadow-sm transition hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ArrowLeft
                className="size-4 transition-transform group-hover:-translate-x-1 motion-reduce:transform-none"
                aria-hidden="true"
              />
              {backLabel}
            </Link>
          )}

          {crumbs && crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="hidden sm:block">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-text-muted">
                {crumbs.map((c, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li key={i} className="flex items-center gap-1">
                      {i > 0 && <ChevronRight className="size-4" aria-hidden="true" />}
                      {c.href && !last ? (
                        <Link href={c.href} className="hover:text-primary hover:underline">
                          {c.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={last ? "page" : undefined}
                          className={last ? "font-semibold text-primary" : undefined}
                        >
                          {c.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>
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