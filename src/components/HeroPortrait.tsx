import type { CSSProperties } from "react";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { cn } from "@/lib/utils";

/** Sets --glow to the hero's accent colour for the shadow-glow utility and accent lines. */
export function heroGlow(hero: Character): CSSProperties {
  return { "--glow": `var(--hero-${hero.id})` } as CSSProperties;
}

/** Thin line in the hero's colour, the only place the colour sits on top of a portrait. */
export function AccentLine({ hero, className }: { hero: Character; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block h-1 w-10 rounded-full", className)}
      style={{ backgroundColor: `var(--hero-${hero.id})` }}
    />
  );
}

/** Small round portrait for lists (leaderboard, vote bars); the name always sits next to it. */
export function HeroPortrait({ hero, className }: { hero: Character; className?: string }) {
  return (
    <img
      src={hero.portrait}
      alt=""
      width={PORTRAIT_SIZE}
      height={PORTRAIT_SIZE}
      loading="lazy"
      className={cn("size-12 shrink-0 rounded-full object-cover object-top shadow-glow", className)}
      style={heroGlow(hero)}
    />
  );
}
