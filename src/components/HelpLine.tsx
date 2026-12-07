import { STRIP_TEXT } from "@/data/texts";
import { cn } from "@/lib/utils";

/** The shared footer text. */
export function HelpLine({ className }: { className?: string }) {
  return <p className={cn("text-center text-sm text-on-backdrop", className)}>{STRIP_TEXT}</p>;
}
