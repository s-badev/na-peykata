import { activeCharacters } from "@/data/characters";

import { HeroPortrait } from "./HeroPortrait";

/** Optional wide bench scene; set a path under /characters/ when the illustration is supplied. */
const BENCH_IMAGE: string | null = null;

export function BenchRow() {
  if (BENCH_IMAGE) {
    return (
      <img
        src={BENCH_IMAGE}
        alt="Петимата герои на пейката и едно свободно място"
        className="w-full rounded-3xl"
        fetchPriority="high"
      />
    );
  }
  return (
    <div
      role="img"
      aria-label="Петимата герои на пейката и едно свободно място за теб"
      className="mx-auto w-full max-w-[340px]"
    >
      <div className="flex items-end justify-between gap-1.5 px-2">
        {activeCharacters.map((hero) => (
          <HeroPortrait key={hero.id} hero={hero} size="sm" />
        ))}
        <div className="size-12 shrink-0 rounded-xl border-2 border-dashed border-muted-foreground/50" />
      </div>
      <div className="mt-1.5 h-3 rounded-full bg-accent" />
      <div className="flex justify-between px-8">
        <div className="h-4 w-2 rounded-b bg-accent" />
        <div className="h-4 w-2 rounded-b bg-accent" />
      </div>
    </div>
  );
}
