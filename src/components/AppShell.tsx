import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { APP_NAME } from "@/data/texts";
import { cn } from "@/lib/utils";

import { BenchLink } from "./BenchLink";

const widths = {
  /** Reading screens that stay phone-width everywhere (help screen). */
  narrow: "max-w-[480px]",
  /** One hero and one conversation. */
  medium: "max-w-[480px] md:max-w-2xl",
  /** Screens built around portraits. */
  wide: "max-w-[960px]",
  /** The hero grid: grows on large screens so four portraits fit in one row. */
  xwide: "max-w-[960px] min-[1100px]:max-w-[1180px]",
} as const;

export function AppShell({
  children,
  header = true,
  benchNavigation = true,
  size = "narrow",
}: {
  children: ReactNode;
  header?: boolean;
  benchNavigation?: boolean;
  size?: keyof typeof widths;
}) {
  return (
    <div className="min-h-screen text-foreground">
      <div className={cn("mx-auto w-full px-4 pb-12 pt-4", widths[size])}>
        {header ? (
          <nav
            className={cn(
              "border-b border-on-photo/35",
              benchNavigation
                ? "sticky top-0 z-30 mb-4 flex min-h-12 items-center justify-between gap-2 rounded-b-xl bg-[#302028]/85 px-1 py-0.5 backdrop-blur-md"
                : "mb-6 pb-2",
            )}
            aria-label="Основна навигация"
          >
            {benchNavigation ? (
              <BenchLink
                aria-label="Обратно към пейката"
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-background px-3 text-sm font-bold text-primary outline-hidden hover:bg-cream-deep focus-visible:ring-3 focus-visible:ring-on-photo"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                На пейката
              </BenchLink>
            ) : null}
            <Link
              to="/home"
              className="inline-flex min-h-11 items-center rounded-md font-sans text-base font-bold text-on-backdrop outline-hidden focus-visible:ring-3 focus-visible:ring-on-photo"
            >
              {APP_NAME}
            </Link>
          </nav>
        ) : null}
        <main className="animate-page-in">{children}</main>
      </div>
    </div>
  );
}
