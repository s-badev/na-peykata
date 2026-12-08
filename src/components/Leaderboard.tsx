import { benchScenes } from "@/data/bench-scenes";
import { getCharacter } from "@/data/characters";
import { LEADERBOARD_MIN_VOTES } from "@/data/settings";
import { useLeaderboard } from "@/hooks/use-content";

import { HeroPortrait } from "./HeroPortrait";
import { SectionTitle } from "./SectionTitle";
import { ErrorState, LoadingSkeleton } from "./states";

const [emptyIllustration] = benchScenes;

export function Leaderboard() {
  const board = useLeaderboard();
  const totalVotes = (board.data ?? []).reduce((total, row) => total + row.total, 0);
  if (totalVotes < LEADERBOARD_MIN_VOTES) return null;

  const rows = (board.data ?? []).flatMap((row) => {
    const hero = getCharacter(row.heroId);
    return hero && row.total > 0 ? [{ hero, total: row.total }] : [];
  });
  const max = Math.max(1, ...rows.map((row) => row.total));

  return (
    <section aria-labelledby="leaderboard-title" className="mt-10">
      <SectionTitle id="leaderboard-title" title="Класация" sub="Кой събира най-много гласове в квартала." />
      {board.isPending ? (
        <LoadingSkeleton rows={3} />
      ) : board.isError ? (
        <ErrorState onRetry={() => void board.refetch()} />
      ) : rows.length === 0 ? (
        <div className="relative overflow-hidden rounded-3xl bg-card shadow-soft">
          <img
            src={emptyIllustration.src}
            alt=""
            width={emptyIllustration.width}
            height={emptyIllustration.height}
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-20"
          />
          <div className="relative px-6 py-12 text-center">
            <p className="font-display text-4xl font-bold leading-none">Още никой не е гласувал. Бъди първият.</p>
            <p className="mt-2 text-muted-foreground">Отвори „Съвет на квартала“ и дай първия глас.</p>
          </div>
        </div>
      ) : (
        <ol className="space-y-4 rounded-3xl bg-background p-5 shadow-soft">
          {rows.map(({ hero, total }, index) => (
            <li key={hero.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3">
              <span className="w-6 text-center text-2xl font-semibold text-muted-foreground">{index + 1}</span>
              <HeroPortrait hero={hero} className="size-14" />
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-display text-2xl font-bold leading-none">{hero.name}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    <span className="text-base font-bold text-foreground">{total}</span>{" "}
                    {total === 1 ? "глас" : "гласа"}
                  </span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{ width: `${(total / max) * 100}%`, backgroundColor: `var(--hero-${hero.id})` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
