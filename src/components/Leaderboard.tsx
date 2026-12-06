import { getCharacter } from "@/data/characters";
import { useLeaderboard } from "@/hooks/use-content";

import { HeroPortrait } from "./HeroPortrait";
import { EmptyState, ErrorState, LoadingSkeleton } from "./states";

export function Leaderboard() {
  const board = useLeaderboard();
  const rows = (board.data ?? []).flatMap((row) => {
    const hero = getCharacter(row.heroId);
    return hero && row.total > 0 ? [{ hero, total: row.total }] : [];
  });

  return (
    <section aria-labelledby="leaderboard-title" className="mt-8">
      <h2 id="leaderboard-title" className="mb-3 font-display text-4xl">
        Класация
      </h2>
      {board.isPending ? (
        <LoadingSkeleton rows={3} />
      ) : board.isError ? (
        <ErrorState onRetry={() => void board.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="Още никой не е гласувал">
          Отвори „Съвет на квартала“ и дай първия глас.
        </EmptyState>
      ) : (
        <ol className="space-y-2">
          {rows.map(({ hero, total }, index) => (
            <li
              key={hero.id}
              className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-3 shadow-soft"
            >
              <span className="w-6 text-center font-display text-3xl text-muted-foreground">{index + 1}</span>
              <HeroPortrait hero={hero} size="sm" />
              <span className="min-w-0 truncate font-semibold">{hero.name}</span>
              <span className="text-sm text-muted-foreground">
                <span className="text-base font-bold text-foreground">{total}</span>{" "}
                {total === 1 ? "глас" : "гласа"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
