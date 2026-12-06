import { STRIP_TEXT } from "@/data/texts";
import { cn } from "@/lib/utils";

/**
 * Permanent strip at the bottom of every screen. Text only: the owner wants no link to the help
 * screen here (`/pomosht` still exists and opens by address).
 */
export function HelpLine({ className }: { className?: string }) {
  return <p className={cn("text-center text-sm text-muted-foreground", className)}>{STRIP_TEXT}</p>;
}
