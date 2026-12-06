import { cn } from "@/lib/utils";

const STAGGER_MS = 60;
const MAX_ANIMATED = 8;

/**
 * Fade-and-rise entrance for list items: 60 ms apart, only the first 8 (the rest are simply there).
 * Spread it on a wrapper such as the <li>, never on the element that moves on hover.
 */
export function rise(index: number, className?: string) {
  return index < MAX_ANIMATED
    ? { className: cn("animate-rise", className), style: { animationDelay: `${index * STAGGER_MS}ms` } }
    : { className: cn(className) };
}
