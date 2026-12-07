import { Link } from "@tanstack/react-router";
import { useMemo } from "react";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { useAnswers } from "@/hooks/use-content";
import type { Question } from "@/lib/content";
import { pickVariant } from "@/lib/pick";
import { heroChatSearch } from "@/lib/search";

import { AccentLine } from "./HeroPortrait";
import { SectionTitle } from "./SectionTitle";
import { ErrorState, LoadingSkeleton } from "./states";
import { Button } from "./ui/button";

export function DutyHero({ hero, question }: { hero: Character; question: Question | null }) {
  const answers = useAnswers(question?.id);
  const quote = useMemo(
    () => (answers.data ? pickVariant(answers.data, hero.id)?.quote : undefined),
    [answers.data, hero.id],
  );

  return (
    <section aria-labelledby="duty-hero-title">
      <SectionTitle
        id="duty-hero-title"
        title="Дежурният на пейката"
        sub={`Днес на пейката седи ${hero.name}`}
        brand
      />
      <div className="grid overflow-hidden rounded-3xl bg-secondary shadow-soft md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="relative aspect-[4/3] bg-cream-deep md:aspect-auto md:min-h-72">
          <img
            src={hero.portrait}
            alt={hero.alt}
            width={PORTRAIT_SIZE}
            height={PORTRAIT_SIZE}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: `${hero.focusX ?? 50}% 18%` }}
          />
        </div>
        <div className="flex min-w-0 flex-col justify-center p-5 md:p-8">
          <AccentLine hero={hero} className="mb-2" />
          <h3 className="font-display text-4xl font-bold leading-none text-primary">{hero.name}</h3>
          <p className="mt-1 text-sm font-semibold text-(color:--home-secondary)">{hero.role}</p>
          <div className="mt-5 text-foreground [&_[role=alert]>p]:text-foreground">
            {!question ? (
              <p className="text-sm">Днес няма въпрос на деня.</p>
            ) : answers.isPending ? (
              <LoadingSkeleton rows={1} />
            ) : answers.isError ? (
              <ErrorState onRetry={() => void answers.refetch()} />
            ) : quote ? (
              <blockquote className="border-l-4 border-accent pl-4 font-quote text-xl italic leading-snug">
                „{quote}“
              </blockquote>
            ) : (
              <p className="text-sm">За въпроса на деня няма цитат от този герой.</p>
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
      </div>
    </section>
  );
}
