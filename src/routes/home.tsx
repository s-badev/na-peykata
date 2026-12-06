import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Dices, Pin, Users } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/AppShell";
import { HelpLine } from "@/components/HelpLine";
import { HeroCard } from "@/components/HeroCard";
import { QuestionPicker } from "@/components/QuestionPicker";
import { ErrorState, LoadingSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { activeCharacters, characters } from "@/data/characters";
import { useQuestions } from "@/hooks/use-content";
import { questionOfTheDay, rollDice } from "@/lib/pick";
import { validateQuestionSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/home")({
  validateSearch: validateQuestionSearch,
  head: () =>
    pageHead("Какво те мъчи днес?", "Избери въпрос, хвърли зарчето или виж въпроса на деня и чуй квартала."),
  component: Home,
});

function Home() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const questions = useQuestions();

  return (
    <AppShell size="wide">
      <h1 className="font-display text-6xl leading-none md:text-7xl">Какво те мъчи днес?</h1>
      <p className="mt-2 text-lg text-muted-foreground">Избери въпрос и реши кой от квартала да ти отговори.</p>

      <div className="mt-6">
        {questions.isPending ? (
          <LoadingSkeleton rows={6} />
        ) : questions.isError ? (
          <ErrorState onRetry={() => void questions.refetch()} />
        ) : (
          <HomeContent questions={questions.data} selectedId={q} onSelect={(id) => void navigate({ to: "/home", search: { q: id }, resetScroll: false })} />
        )}
      </div>
      <HelpLine className="mt-8" />
    </AppShell>
  );
}

function HomeContent({
  questions,
  selectedId,
  onSelect,
}: {
  questions: NonNullable<ReturnType<typeof useQuestions>["data"]>;
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const navigate = useNavigate();
  const [rolling, setRolling] = useState(false);
  const daily = questionOfTheDay(questions, new Date());
  const selected = questions.find((question) => question.id === selectedId);

  const roll = () => {
    if (rolling) return;
    const result = rollDice(questions, characters);
    if (!result) return;
    setRolling(true);
    // The dice shakes first; visitors who asked for less motion go straight to the answer.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(
      () =>
        void navigate({
          to: "/chat/$heroId",
          params: { heroId: result.hero.id },
          search: { q: result.question.id },
        }),
      still ? 0 : 600,
    );
  };

  return (
    <div className="space-y-10">
      <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-10">
        {daily ? (
          <Link
            to="/council"
            search={{ q: daily.id }}
            className="relative block -rotate-1 rounded-md bg-secondary px-6 pb-5 pt-8 shadow-lift outline-hidden transition-transform duration-300 hover:rotate-0 hover:scale-[1.02] focus-visible:ring-3 focus-visible:ring-ring"
            data-testid="daily-question"
          >
            <Pin
              className="absolute left-1/2 top-2 size-6 -translate-x-1/2 rotate-12 fill-primary text-primary"
              aria-hidden="true"
            />
            <span className="block text-xs font-bold uppercase tracking-[0.2em] text-primary">Въпрос на деня</span>
            <span className="mt-2 block font-quote text-3xl italic leading-tight md:text-4xl">{daily.text}</span>
            <span className="mt-3 block text-sm text-muted-foreground">Виж какво казват трима от квартала</span>
          </Link>
        ) : null}

        <div className="text-center">
          <button
            type="button"
            onClick={roll}
            aria-label="Зарчето: изненадай ме"
            className="mx-auto grid size-24 place-items-center rounded-full bg-accent text-accent-foreground shadow-lift outline-hidden transition-transform duration-300 hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring"
          >
            <Dices className={rolling ? "size-11 animate-dice-shake" : "size-11"} aria-hidden="true" />
          </button>
          <p className="mt-3 font-display text-2xl leading-none">Зарчето</p>
          <p className="mt-1 font-quote text-base italic text-muted-foreground">Нека кварталът реши.</p>
        </div>
      </div>

      <section aria-labelledby="bench-title">
        <h2 id="bench-title" className="font-display text-5xl leading-none">
          Кой е на пейката
        </h2>
        <ul className="-mx-4 mt-1 flex snap-x gap-3 overflow-x-auto px-4 py-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {activeCharacters.map((hero, index) => (
            <li
              key={hero.id}
              className="w-[46%] shrink-0 snap-start animate-rise md:w-auto"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <HeroCard hero={hero} questionId={selectedId} eager />
            </li>
          ))}
        </ul>
      </section>

      <div>
        <h2 className="mb-4 font-display text-5xl leading-none">Избери въпрос</h2>
        <QuestionPicker
          questions={questions}
          selectedId={selectedId}
          onSelect={(question) => onSelect(question.id)}
        />
      </div>

      {selected ? (
        <div className="sticky bottom-3 z-10 rounded-3xl bg-card p-4 shadow-lift" data-testid="selected-actions">
          <p className="text-sm text-muted-foreground">Избрано:</p>
          <p className="font-quote text-lg italic">{selected.text}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Button asChild size="touch">
              <Link to="/heroes" search={{ q: selected.id }}>
                Избери герой
              </Link>
            </Button>
            <Button asChild size="touch" variant="secondary">
              <Link to="/council" search={{ q: selected.id }}>
                <Users aria-hidden="true" />
                Съвет на квартала
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
