import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { APP_NAME } from "@/data/texts";
import { cn } from "@/lib/utils";

export function AppShell({
  children,
  header = true,
  wide = false,
}: {
  children: ReactNode;
  header?: boolean;
  wide?: boolean;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className={cn("mx-auto w-full max-w-[480px] px-4 pb-12 pt-4", wide && "lg:max-w-5xl")}>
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
        <main>{children}</main>
      </div>
    </div>
  );
}
