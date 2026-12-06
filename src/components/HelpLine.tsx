import { Link } from "@tanstack/react-router";

import { HELP_LINK_TEXT, STRIP_TEXT } from "@/data/texts";
import { cn } from "@/lib/utils";

/**
 * Permanent strip under replies; the link opens the help screen, which needs no 18+ step.
 * Welcome shows the strip without the link (`link={false}`), by the owner's choice.
 */
export function HelpLine({ className, link = true }: { className?: string; link?: boolean }) {
  if (!link) {
    return <p className={cn("text-center text-sm text-muted-foreground", className)}>{STRIP_TEXT}</p>;
  }
  return (
    <p className={cn("text-center text-sm text-muted-foreground", className)}>
      {STRIP_TEXT} ·{" "}
      <Link
        to="/pomosht"
        className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
      >
        {HELP_LINK_TEXT}
      </Link>
    </p>
  );
}
