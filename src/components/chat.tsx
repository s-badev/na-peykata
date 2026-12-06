import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { cn } from "@/lib/utils";

import { AccentLine, heroGlow } from "./HeroPortrait";

/** The hero's portrait as a large rounded banner, name and role on the plum scrim. */
export function ChatHeader({ hero, compact = false }: { hero: Character; compact?: boolean }) {
  const Title = compact ? "h2" : "h1";
  return (
    <header
      className={cn(
        "relative overflow-hidden rounded-3xl bg-secondary shadow-glow",
        compact ? "h-52" : "h-60 md:h-80",
      )}
      style={heroGlow(hero)}
    >
      <img
        src={hero.portrait}
        alt={hero.alt}
        width={PORTRAIT_SIZE}
        height={PORTRAIT_SIZE}
        fetchPriority={compact ? "auto" : "high"}
        className="absolute inset-0 size-full object-cover object-[center_20%]"
      />
      <div className="absolute inset-x-0 bottom-0 scrim-plum px-5 pb-4 pt-16 text-on-photo">
        <AccentLine hero={hero} className="mb-2" />
        <Title className={cn("font-display leading-none", compact ? "text-4xl" : "text-5xl md:text-6xl")}>
          {hero.name}
        </Title>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest">{hero.role}</p>
      </div>
    </header>
  );
}

/** The visitor's chosen question: the smaller bubble on the right. */
export function QuestionBubble({ text }: { text: string }) {
  return (
    <p className="relative ml-auto w-fit max-w-[80%] rounded-3xl bg-secondary px-4 py-2.5 text-sm font-medium">
      <span aria-hidden="true" className="absolute -bottom-1 right-6 size-3 rotate-45 rounded-[2px] bg-secondary" />
      <span className="relative">{text}</span>
    </p>
  );
}

/** Small tail pointing up, toward the hero's face in the banner above. */
function TailUp() {
  return <span aria-hidden="true" className="absolute -top-1.5 left-9 size-4 rotate-45 rounded-[3px] bg-card" />;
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
export function ReplyBubble({ reply, quote }: { reply: string; quote: string }) {
  return (
    <div className="relative animate-bubble-pop rounded-3xl bg-card p-5 shadow-soft" data-testid="reply">
      <TailUp />
      <p className="relative text-base leading-relaxed">{reply}</p>
      <blockquote className="mt-4 border-l-4 border-accent pl-4 font-quote text-xl italic leading-snug">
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
