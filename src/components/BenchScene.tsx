import { useEffect, useRef, useState } from "react";

import { activeCharacters, BENCH_SCENE, type Character } from "@/data/characters";
import { pickRandom } from "@/lib/pick";
import { cn } from "@/lib/utils";

const POP_EVERY_MS = 2600;
const BOUNCE_MS = 380;

const benchHeroes = activeCharacters.flatMap((hero) =>
  hero.bench ? [{ hero, bench: hero.bench }] : [],
);

// Each hero's tappable column: from halfway to the previous head to halfway to the next one.
const columns = benchHeroes.map(({ bench }, index) => {
  const prev = benchHeroes[index - 1]?.bench.x;
  const next = benchHeroes[index + 1]?.bench.x;
  const left = prev === undefined ? 0 : (prev + bench.x) / 2;
  const right = next === undefined ? 100 : (next + bench.x) / 2;
  return { left, width: right - left, anchor: ((bench.x - left) / (right - left)) * 100 };
});

/**
 * The bench at golden hour, as a rounded card. The heroes "wake up" one after another with a
 * speech bubble; every hero is a real button, so the bubbles work with touch, mouse and keyboard.
 * Bubbles end above the tallest head (the buttons start there), so no bubble ever covers a face;
 * the space above the card is where the bubbles grow into.
 */
export function BenchScene({ onPick }: { onPick: (hero: Character) => void }) {
  const [spoken, setSpoken] = useState<{ index: number; line: string; turn: number } | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [bouncing, setBouncing] = useState<number | null>(null);
  const turn = useRef(0);

  useEffect(() => {
    const speak = () => {
      const n = turn.current++;
      setSpoken((last) => {
        // First everyone in bench order, then whoever feels like it (never the same hero twice in a row).
        const index =
          n < benchHeroes.length
            ? n
            : (pickRandom(benchHeroes.map((_, i) => i).filter((i) => i !== last?.index)) ?? 0);
        const lines = benchHeroes[index]?.bench.lines ?? [];
        const line = (n < benchHeroes.length ? lines[0] : pickRandom(lines)) ?? "";
        return { index, line, turn: n };
      });
    };
    const first = setTimeout(speak, 700);
    const timer = setInterval(speak, POP_EVERY_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const shown = bouncing ?? focused ?? spoken?.index ?? null;

  return (
    <div className="relative pt-12 md:pt-6">
      <div className="overflow-hidden rounded-3xl shadow-soft">
        <img
          src={BENCH_SCENE.src}
          alt={BENCH_SCENE.alt}
          width={BENCH_SCENE.width}
          height={BENCH_SCENE.height}
          fetchPriority="high"
          className="block h-auto w-full origin-[50%_40%] animate-ken-burns"
        />
      </div>

      {/* Same box as the picture, so the percentages below are percentages of the picture. */}
      <div className="absolute inset-x-0 bottom-0 top-12 md:top-6">
        {benchHeroes.map(({ hero, bench }, index) => {
          const column = columns[index];
          if (!column) return null;
          const line = shown === index ? (spoken?.index === index ? spoken.line : bench.lines[0]) : null;
          // Keep the bubble inside the picture: lean it right for the first hero, left for the last.
          const lean = Math.min(88, Math.max(12, bench.x));
          return (
            <button
              key={hero.id}
              type="button"
              aria-label={`${hero.name}: към разговора`}
              className="absolute top-[12%] h-[63%] rounded-2xl outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
              style={{ left: `${column.left}%`, width: `${column.width}%` }}
              onFocus={() => setFocused(index)}
              onBlur={() => setFocused(null)}
              onMouseEnter={() => setFocused(index)}
              onMouseLeave={() => setFocused(null)}
              onClick={() => {
                if (bouncing !== null) return;
                setBouncing(index);
                setTimeout(() => {
                  setBouncing(null);
                  onPick(hero);
                }, BOUNCE_MS);
              }}
            >
              {line ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-full block w-max max-w-[60vw] md:max-w-xs"
                  style={{ left: `${column.anchor}%`, transform: `translateX(-${lean}%)` }}
                >
                  <span
                    key={bouncing === index ? "bounce" : `${spoken?.turn ?? 0}-${focused ?? "auto"}`}
                    className={cn(
                      "relative block rounded-[18px] bg-card px-3 py-2 text-left font-quote text-sm italic leading-snug text-foreground shadow-lift md:px-4 md:text-lg",
                      bouncing === index ? "animate-bubble-bounce" : "animate-bubble-pop",
                    )}
                    style={{ transformOrigin: `${lean}% 100%` }}
                  >
                    <span
                      className="absolute -bottom-1 size-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-card"
                      style={{ left: `${lean}%` }}
                    />
                    <span className="relative">„{line}“</span>
                  </span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
