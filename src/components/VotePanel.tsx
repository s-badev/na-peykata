import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { characters, PORTRAIT_SIZE, type Character } from "@/data/characters";
import { useVoteTotals } from "@/hooks/use-content";
import { castVote } from "@/lib/content";
import { getLocalVote, saveLocalVote } from "@/lib/device";
import { cn } from "@/lib/utils";

import { HeroPortrait } from "./HeroPortrait";
import { LoadingSkeleton } from "./states";

export function VotePanel({ questionId, heroes }: { questionId: string; heroes: Character[] }) {
  const queryClient = useQueryClient();
  const [choice, setChoice] = useState<string | null>(() => getLocalVote(questionId));
  const totals = useVoteTotals(questionId, choice !== null);

  const vote = useMutation({
    mutationFn: (heroId: string) => castVote(questionId, heroId),
    onSuccess: async (_data, heroId) => {
      saveLocalVote(questionId, heroId);
      setChoice(heroId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["vote-totals", questionId] }),
        queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
      ]);
    },
  });

  const counts = new Map((totals.data ?? []).map((t) => [t.heroId, t.total]));
  const shownIds = new Set(heroes.map((h) => h.id));
  const bars = [...heroes, ...characters.filter((h) => !shownIds.has(h.id) && (counts.get(h.id) ?? 0) > 0)];
  const max = Math.max(1, ...bars.map((h) => counts.get(h.id) ?? 0));

  return (
    <section aria-labelledby="vote-title" className="mt-10 rounded-3xl bg-card p-5 shadow-soft sm:p-7">
      <h2 id="vote-title" className="font-display text-[32px] font-bold leading-none md:text-[40px]">
        Кой отговори най-добре?
      </h2>
      <p className="mt-1 font-quote text-[15px] italic text-muted-foreground">
        Докосни портрета на героя, който те убеди.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
        {heroes.map((hero) => {
          const chosen = choice === hero.id;
          return (
            <button
              key={hero.id}
              type="button"
              disabled={vote.isPending}
              aria-pressed={chosen}
              onClick={() => vote.mutate(hero.id)}
              className={cn(
                "group relative aspect-square overflow-hidden rounded-3xl bg-secondary shadow-soft outline-hidden transition-[transform,box-shadow] duration-300 hover:scale-[1.03] hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-60",
                chosen && "ring-4 ring-primary",
              )}
            >
              <img
                src={hero.portrait}
                alt=""
                width={PORTRAIT_SIZE}
                height={PORTRAIT_SIZE}
                loading="lazy"
                className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-x-0 bottom-0 scrim-plum px-2 pb-2 pt-10 font-display text-xl font-bold leading-none text-on-photo sm:text-3xl">
                {hero.name}
              </span>
              {chosen ? (
                <span className="absolute inset-0 grid place-items-center pb-6">
                  <span className="animate-stamp rounded-md border-2 border-on-photo bg-primary px-2 py-0.5 text-sm font-bold uppercase tracking-wider text-on-photo shadow-lift sm:text-xl">
                    Гласувах
                  </span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {vote.isError ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
          Гласът не се записа. Опитай пак.
        </p>
      ) : null}

      {choice !== null ? (
        <div className="mt-5" data-testid="vote-results">
          <p className="font-semibold">Благодарим! Гласът ти е отчетен.</p>
          <p className="text-sm text-muted-foreground">Можеш да смениш избора си, новият глас заменя стария.</p>
          {totals.isPending ? (
            <div className="mt-3">
              <LoadingSkeleton rows={2} />
            </div>
          ) : totals.isError ? (
            <p role="alert" className="mt-3 text-sm text-muted-foreground">
              Резултатите не се заредиха.{" "}
              <button type="button" className="min-h-11 font-semibold text-primary underline" onClick={() => void totals.refetch()}>
                Опитай пак
              </button>
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {bars.map((hero) => {
                const total = counts.get(hero.id) ?? 0;
                return (
                  <li key={hero.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                    <HeroPortrait hero={hero} className="size-11" />
                    <div className="min-w-0">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold">{hero.name}</span>
                        <span className="text-muted-foreground" data-testid={`votes-${hero.id}`}>
                          {total}
                        </span>
                      </div>
                      <div className="mt-1 h-3 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full transition-[width] duration-500"
                          style={{ width: `${(total / max) * 100}%`, backgroundColor: `var(--hero-${hero.id})` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}
