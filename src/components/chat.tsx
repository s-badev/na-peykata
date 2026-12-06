import type { CSSProperties } from "react";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { cn } from "@/lib/utils";

import { AccentLine } from "./HeroPortrait";

/**
 * The hero's banner: the portrait fills the whole card, centred on the face (`focusX`), and the
 * name and role sit bottom-left on a plum scrim that covers only the bottom edge.
 */
export function ChatHeader({ hero, compact = false }: { hero: Character; compact?: boolean }) {
  const Title = compact ? "h2" : "h1";
  return (
    <header
      className={cn(
        "relative h-[220px] overflow-hidden rounded-3xl bg-secondary shadow-soft",
        !compact && "md:h-[320px]",
      )}
    >
      <img
        src={hero.portrait}
        alt={hero.alt}
        width={PORTRAIT_SIZE}
        height={PORTRAIT_SIZE}
        fetchPriority={compact ? "auto" : "high"}
        className={cn(
          "absolute inset-0 size-full object-cover object-[var(--focus-x)_18%]",
          // The wide desktop banner shows less of the portrait's height, so it starts higher.
          !compact && "md:object-[var(--focus-x)_9%]",
        )}
        style={{ "--focus-x": `${hero.focusX ?? 50}%` } as CSSProperties}
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[38%] scrim-plum" />
      <div className="absolute inset-x-0 bottom-0 px-5 pb-4 text-on-photo">
        <AccentLine hero={hero} className="mb-2" />
        <Title className="font-display text-[30px] leading-none">{hero.name}</Title>
        <p className="mt-1 text-[11px] font-semibold uppercase leading-[1.3] tracking-wider">
          {hero.role}
        </p>
      </div>
    </header>
  );
}

/** The visitor's chosen question: the smaller bubble on the right. */
export function QuestionBubble({ text }: { text: string }) {
  return (
    <p className="relative my-2 ml-auto w-fit max-w-[80%] rounded-3xl bg-secondary px-4 py-2.5 text-sm font-medium">
      <span
        aria-hidden="true"
        className="absolute -bottom-1 right-6 size-3 rotate-45 rounded-[2px] bg-secondary"
      />
      <span className="relative">{text}</span>
    </p>
  );
}

/** Small tail pointing up, toward the hero's face in the banner above. */
function TailUp() {
  return (
    <span
      aria-hidden="true"
      className="absolute -top-1.5 left-6 size-4 rotate-45 rounded-[3px] bg-card"
    />
  );
}

export function TypingIndicator({ name }: { name: string }) {
  return (
    <div role="status" className="relative w-fit rounded-3xl bg-card px-6 py-5 shadow-soft">
      <TailUp />
      <span className="sr-only">{name} пише…</span>
      <span className="relative flex gap-1.5" aria-hidden="true">
        <span className="size-2.5 animate-bounce rounded-full bg-muted-foreground" />
        <span className="size-2.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
        <span className="size-2.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
      </span>
    </div>
  );
}

/** The reply as a speech bubble from the portrait; the short quote is the line the share card uses. */
export function ReplyBubble({
  reply,
  quote,
  stretch = false,
}: {
  reply: string;
  quote: string;
  stretch?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative animate-bubble-pop rounded-3xl bg-card p-5 shadow-soft",
        stretch && "md:flex md:flex-1 md:flex-col",
      )}
      data-testid="reply"
    >
      <TailUp />
      <p className="relative text-[17px] leading-[1.6]">{reply}</p>
      <blockquote
        className={cn(
          "mt-4 border-l-4 border-accent pl-4 font-quote text-xl italic leading-snug",
          stretch && "md:mt-auto md:pt-4",
        )}
      >
        „{quote}“
      </blockquote>
    </div>
  );
}

/** A short line in the hero's voice, as a bubble (used before a question is chosen). */
export function PhraseBubble({ text }: { text: string }) {
  return (
    <p className="relative w-fit max-w-[90%] rounded-3xl bg-card px-5 py-3 font-quote text-xl italic shadow-soft">
      <TailUp />
      <span className="relative">„{text}“</span>
    </p>
  );
}
