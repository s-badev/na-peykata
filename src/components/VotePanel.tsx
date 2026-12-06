import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useState } from "react";

import { characters, type Character } from "@/data/characters";
import { useVoteTotals } from "@/hooks/use-content";
import { castVote } from "@/lib/content";
import { getLocalVote, saveLocalVote } from "@/lib/device";
import { cn } from "@/lib/utils";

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
    <section aria-labelledby="vote-title" className="mt-6 rounded-3xl bg-card p-5 shadow-soft">
      <h2 id="vote-title" className="font-display text-4xl">
        Кой отговори най-добре?
      </h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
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
                "flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-4 text-base font-semibold transition-colors disabled:opacity-60",
                chosen ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/60",
              )}
            >
              {chosen ? <Check className="size-4" aria-hidden="true" /> : null}
              {hero.name}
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
                  <li key={hero.id}>
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">{hero.name}</span>
                      <span className="text-muted-foreground" data-testid={`votes-${hero.id}`}>
                        {total}
                      </span>
                    </div>
                    <div className="mt-1 h-3 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full transition-[width]"
                        style={{ width: `${(total / max) * 100}%`, backgroundColor: `var(--hero-${hero.id})` }}
                      />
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
