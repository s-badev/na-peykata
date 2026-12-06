import type { Character } from "@/data/characters";

import { frameStyle, HeroPortrait } from "./HeroPortrait";

export function ChatHeader({ hero, compact = false }: { hero: Character; compact?: boolean }) {
  const Title = compact ? "h2" : "h1";
  return (
    <header
      className={
        compact
          ? "flex items-center gap-3 rounded-2xl p-3"
          : "flex items-center gap-4 rounded-3xl p-5 shadow-soft"
      }
      style={frameStyle(hero)}
    >
      <HeroPortrait hero={hero} size={compact ? "sm" : "lg"} className="ring-4 ring-card" />
      <div className="min-w-0">
        <Title className={compact ? "font-display text-3xl leading-none" : "font-display text-5xl leading-none"}>
          {hero.name}
        </Title>
        <p className={compact ? "text-sm" : "mt-1 text-base"}>{hero.role}</p>
      </div>
    </header>
  );
}

export function QuestionBubble({ text }: { text: string }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-secondary px-4 py-3 text-base font-medium">
      {text}
    </p>
  );
}

export function TypingIndicator({ name }: { name: string }) {
  return (
    <div
      role="status"
      className="flex w-fit items-center gap-2 rounded-3xl rounded-bl-md bg-card px-4 py-3 text-sm text-muted-foreground shadow-soft"
    >
      <span>{name} пише…</span>
      <span className="flex gap-1" aria-hidden="true">
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
      </span>
    </div>
  );
}

/** The reply, with the short quote as the highlighted line that the share card uses. */
export function ReplyBubble({ reply, quote }: { reply: string; quote: string }) {
  return (
    <div className="rounded-3xl rounded-bl-md bg-card p-5 shadow-soft" data-testid="reply">
      <p className="text-base leading-relaxed">{reply}</p>
      <blockquote className="mt-4 border-l-4 border-accent pl-4 font-quote text-xl italic leading-snug">
        „{quote}“
      </blockquote>
    </div>
  );
}
