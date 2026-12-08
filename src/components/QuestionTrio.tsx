import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { activeCharacters, type Character } from "@/data/characters";
import { useAnswers } from "@/hooks/use-content";
import type { Answer } from "@/lib/content";
import { pickTrio, pickVariant } from "@/lib/pick";
import { heroChatSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

import { ReplyBubble } from "./chat";
import { AccentLine, HeroPortrait } from "./HeroPortrait";
import { EmptyState, ErrorState, LoadingSkeleton } from "./states";
import { Button } from "./ui/button";

type Draw = {
  questionId: string;
  round: number;
  cards: { hero: Character; answer: Answer }[];
};

export function QuestionTrio({
  questionId,
  open,
  round,
  onRefresh,
  onClose,
}: {
  questionId: string | undefined;
  open: boolean;
  round: number;
  onRefresh: () => void;
  onClose: () => void;
}) {
  const { data: answers, isError, isFetching, refetch } = useAnswers(open ? questionId : undefined);
  const [draw, setDraw] = useState<Draw | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const current = draw?.questionId === questionId && draw?.round === round ? draw : null;

  useEffect(() => {
    if (!open || !questionId || !answers || isError || current) return;

    const answeringIds = new Set(answers.map(({ heroId }) => heroId));
    const candidates = activeCharacters.filter(({ id }) => answeringIds.has(id));
    const trio = pickTrio(candidates, draw?.cards.map(({ hero }) => hero.id) ?? []);
    const cards = trio.flatMap((hero) => {
      const answer = pickVariant(answers, hero.id);
      return answer ? [{ hero, answer }] : [];
    });
    if (row.current) row.current.scrollLeft = 0;
    setDraw({ questionId, round, cards });
  }, [answers, current, draw, isError, open, questionId, round]);

  if (!open) return null;

  const failed = isError && !isFetching;
  const loading = !current && !failed;
  const visible = !failed && (draw?.cards.length ?? 0) > 0;

  return (
    <div className="animate-reveal">
      {failed ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : current && current.cards.length === 0 ? (
        <EmptyState title="За този въпрос още няма отговори от квартала." />
      ) : (
        <div className="grid min-w-0">
          {visible && (
            <div
              ref={row}
              role="group"
              aria-label="Карти с отговори"
              tabIndex={loading ? -1 : 0}
              aria-hidden={loading || undefined}
              className={cn(
                "col-start-1 row-start-1 grid min-w-0 snap-x snap-mandatory auto-cols-[80%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain rounded-3xl p-1 pb-3 focus-visible:ring-3 focus-visible:ring-ring md:snap-none md:grid-flow-row md:grid-cols-3 md:gap-4 md:overflow-visible",
                loading && "invisible",
              )}
            >
              {draw?.cards.map(({ hero, answer }) => (
                <article
                  key={hero.id}
                  className="flex min-w-0 snap-start flex-col gap-4 rounded-3xl bg-secondary p-4 wrap-anywhere shadow-soft"
                >
                  <header className="flex items-center gap-3">
                    <HeroPortrait hero={hero} />
                    <div className="min-w-0">
                      <AccentLine hero={hero} className="mb-1.5" />
                      <h3 className="font-display text-2xl leading-tight font-bold">{hero.name}</h3>
                      <p className="mt-1 text-[11px] leading-tight font-semibold tracking-wider text-muted-foreground uppercase">
                        {hero.role}
                      </p>
                    </div>
                  </header>
                  <ReplyBubble reply={answer.reply} quote={answer.quote} />
                  <Button asChild size="touch" className="mt-auto">
                    <Link
                      to="/chat/$heroId"
                      params={{ heroId: hero.id }}
                      search={heroChatSearch({ id: answer.questionId }, answer.id)}
                    >
                      Питай {hero.name}
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          )}
          {loading && (
            <div className="col-start-1 row-start-1 min-h-64 rounded-3xl bg-secondary p-4 shadow-soft">
              <LoadingSkeleton rows={3} />
            </div>
          )}
        </div>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          size="touch"
          onClick={onRefresh}
          disabled={failed || !draw?.cards.length}
        >
          Нови трима
        </Button>
        <Button type="button" size="touch" variant="outline" onClick={onClose}>
          Затвори
        </Button>
      </div>
    </div>
  );
}
