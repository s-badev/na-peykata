import type { CSSProperties } from "react";

import type { Character } from "@/data/characters";
import { cn } from "@/lib/utils";

/** Frame colour comes from the --hero-<id> token; text stays plum on the light frames. */
export function frameStyle(hero: Character): CSSProperties {
  return {
    backgroundColor: `var(--hero-${hero.id})`,
    color: hero.onFrame === "dark" ? "var(--foreground)" : "var(--on-frame-light)",
  };
}

const sizes = {
  sm: "size-12 rounded-xl text-3xl",
  md: "size-16 rounded-2xl text-4xl",
  lg: "size-24 rounded-3xl text-6xl",
} as const;

export function HeroPortrait({
  hero,
  size = "md",
  className,
}: {
  hero: Character;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden font-display leading-none",
        sizes[size],
        className,
      )}
      style={frameStyle(hero)}
      aria-hidden="true"
    >
      {hero.portrait ? (
        <img src={hero.portrait} alt="" className="size-full object-cover" />
      ) : (
        hero.initial
      )}
    </div>
  );
}
