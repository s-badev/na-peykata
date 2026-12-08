import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { PORTRAIT_SIZE } from "@/data/characters";
import { useAnswers } from "@/hooks/use-content";
import type { Question } from "@/lib/content";
import { getDutyHeroForPage } from "@/lib/duty-hero";
import { pickVariant } from "@/lib/pick";
import { heroChatSearch } from "@/lib/search";

import { AccentLine } from "./HeroPortrait";
import { SectionTitle } from "./SectionTitle";
import { ErrorState, LoadingSkeleton } from "./states";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

export function DutyHero({ question }: { question: Question | null }) {
  const [duty, setDuty] = useState<ReturnType<typeof getDutyHeroForPage>>(null);
  const needsQuote = duty && !duty.thought;
  const answers = useAnswers(needsQuote ? question?.id : undefined);

  useEffect(() => {
    setDuty(getDutyHeroForPage());
  }, []);

  const hero = duty?.hero;
  const quote =
    needsQuote && pickVariant(answers.data ?? [], duty.hero.id, () => duty.quoteRoll)?.quote;
  const message = duty?.thought ?? (quote && !answers.isError ? `„${quote}“` : null);

  return (
    <section aria-labelledby="duty-hero-title" className="xl:-mx-12">
      <SectionTitle
        id="duty-hero-title"
        title="Дежурният на пейката"
        sub={hero ? `Днес на пейката седи ${hero.name}` : "\u00a0"}
        brand
      />
      <div
        aria-busy={!hero}
        className="grid overflow-hidden rounded-3xl bg-secondary shadow-soft md:grid-cols-[42%_minmax(0,1fr)]"
      >
        <div className="relative aspect-square self-start bg-cream-deep">
          {hero ? (
            <img
              src={hero.portrait}
              alt={hero.alt}
              width={PORTRAIT_SIZE}
              height={PORTRAIT_SIZE}
              loading="lazy"
              className="absolute inset-0 size-full animate-duty-fade object-cover object-top"
            />
          ) : null}
        </div>
        {hero ? (
          <div className="flex min-h-68 min-w-0 animate-duty-fade flex-col justify-center p-5 md:min-h-0 md:p-6 lg:p-8">
            <AccentLine hero={hero} className="mb-2" />
            <h3 className="font-display text-4xl font-bold leading-none text-primary">
              {hero.name}
            </h3>
            <p className="mt-1 text-sm font-semibold text-(color:--home-secondary)">{hero.role}</p>
            <div className="mt-5 text-foreground [&_[role=alert]>p]:text-foreground">
              {message ? (
                <blockquote className="border-l-4 border-accent pl-4 font-quote text-lg italic leading-snug wrap-anywhere lg:text-xl">
                  {message}
                </blockquote>
              ) : !question ? (
                <p className="text-sm">В момента няма въпрос към пейката.</p>
              ) : answers.isPending ? (
                <LoadingSkeleton rows={1} />
              ) : answers.isError ? (
                <ErrorState onRetry={() => void answers.refetch()} />
              ) : (
                <p className="text-sm">За този въпрос няма цитат от героя.</p>
              )}
            </div>
            <Button asChild size="touch" className="mt-5 md:self-start">
              <Link
                to="/chat/$heroId"
                params={{ heroId: hero.id }}
                search={heroChatSearch(question ?? undefined)}
              >
                Попитай {hero.name}
              </Link>
            </Button>
          </div>
        ) : (
          <div
            className="flex min-h-68 flex-col justify-center gap-4 p-5 md:min-h-0 md:p-6 lg:p-8"
            aria-hidden="true"
          >
            <Skeleton className="h-9 w-2/3 max-w-48" />
            <Skeleton className="h-5 w-1/2 max-w-36" />
            <Skeleton className="mt-3 h-12 w-full max-w-64" />
          </div>
        )}
      </div>
    </section>
  );
}
