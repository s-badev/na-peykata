import { Link } from "@tanstack/react-router";

import type { Character } from "@/data/characters";
import { cn } from "@/lib/utils";

import { HeroPortrait } from "./HeroPortrait";

export function HeroCard({ hero, questionId }: { hero: Character; questionId?: string | undefined }) {
  const body = (
    <>
      <HeroPortrait hero={hero} size="md" />
      <h3 className="mt-3 font-display text-3xl leading-none">{hero.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{hero.role}</p>
      <p className="mt-2 font-quote text-sm italic">„{hero.phrase}“</p>
    </>
  );
  const base = "relative flex h-full flex-col rounded-3xl border-4 bg-card p-4 text-left shadow-soft";
  const style = { borderColor: `var(--hero-${hero.id})` };

  if (!hero.active) {
    return (
      <div className={cn(base, "opacity-55 grayscale")} style={style} aria-disabled="true">
        <span className="absolute right-3 top-3 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
          скоро
        </span>
        {body}
      </div>
    );
  }
  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={questionId ? { q: questionId } : {}}
      className={cn(base, "transition-transform hover:-translate-y-0.5")}
      style={style}
    >
      {body}
    </Link>
  );
}
