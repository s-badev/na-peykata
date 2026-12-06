import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { APP_NAME } from "@/data/texts";
import { cn } from "@/lib/utils";

const widths = {
  /** Reading screens that stay phone-width everywhere (help screen). */
  narrow: "max-w-[480px]",
  /** One hero and one conversation. */
  medium: "max-w-[480px] md:max-w-2xl",
  /** Screens built around portraits. */
  wide: "max-w-[960px]",
} as const;

export function AppShell({
  children,
  header = true,
  size = "narrow",
}: {
  children: ReactNode;
  header?: boolean;
  size?: keyof typeof widths;
}) {
  return (
    <div className="min-h-screen text-foreground">
      <div className={cn("mx-auto w-full px-4 pb-12 pt-4", widths[size])}>
        {header ? (
          <nav className="mb-4" aria-label="Основна навигация">
            <Link
              to="/home"
              className="inline-flex min-h-11 items-center font-display text-2xl text-primary"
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
