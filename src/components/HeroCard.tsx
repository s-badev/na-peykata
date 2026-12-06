import { Link } from "@tanstack/react-router";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { cn } from "@/lib/utils";

import { AccentLine, heroGlow } from "./HeroPortrait";

/** Full-portrait card: name, role and a mini speech bubble over the plum scrim. */
export function HeroCard({
  hero,
  questionId,
  eager = false,
}: {
  hero: Character;
  questionId?: string | undefined;
  eager?: boolean;
}) {
  const body = (
    <>
      <img
        src={hero.portrait}
        alt={hero.alt}
        width={PORTRAIT_SIZE}
        height={PORTRAIT_SIZE}
        loading={eager ? "eager" : "lazy"}
        className={cn(
          "absolute inset-0 size-full object-cover object-top transition-transform duration-500",
          hero.active
            ? "group-hover:scale-[1.04] group-active:scale-[1.04]"
            : "scale-105 blur-[1.5px] grayscale",
        )}
      />
      <div className="absolute inset-x-0 bottom-0 scrim-plum px-3 pb-3 pt-16 text-on-photo sm:px-4 sm:pb-4">
        <AccentLine hero={hero} className="mb-2" />
        <h3 className="font-display text-3xl leading-none sm:text-4xl">{hero.name}</h3>
        <p className="mt-1 text-[11px] font-semibold uppercase leading-tight tracking-widest">{hero.role}</p>
        <p className="relative mt-3 rounded-2xl bg-card px-3 py-1.5 font-quote text-[13px] italic leading-snug text-foreground sm:text-sm">
          <span aria-hidden="true" className="absolute -top-1 left-4 size-3 rotate-45 rounded-[2px] bg-card" />
          <span className="relative">„{hero.caption}“</span>
        </p>
      </div>
    </>
  );
  const base = "group relative block aspect-[3/4] overflow-hidden rounded-3xl bg-secondary sm:aspect-[4/5]";

  if (!hero.active) {
    return (
      <div className={cn(base, "shadow-soft")} aria-disabled="true">
        {body}
        <span className="absolute -right-11 top-5 w-40 rotate-45 bg-primary py-1 text-center text-xs font-bold tracking-[0.2em] text-primary-foreground shadow-soft">
          СКОРО
        </span>
      </div>
    );
  }
  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={questionId ? { q: questionId } : {}}
      className={cn(
        base,
        "shadow-glow outline-hidden transition-[transform,box-shadow] duration-300 hover:scale-[1.03] hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring active:scale-[1.03]",
      )}
      style={heroGlow(hero)}
    >
      {body}
    </Link>
  );
}
