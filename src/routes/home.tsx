import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Dices, Pin, Users, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { DutyHero } from "@/components/DutyHero";
import { HelpLine } from "@/components/HelpLine";
import { HeroCard } from "@/components/HeroCard";
import { QuestionPicker } from "@/components/QuestionPicker";
import { QuestionTrio } from "@/components/QuestionTrio";
import { BrandTitle, PageTitle, SectionTitle } from "@/components/SectionTitle";
import { ErrorState, LoadingSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { activeCharacters, characters } from "@/data/characters";
import { useQuestions } from "@/hooks/use-content";
import { useHeroRowSize } from "@/hooks/use-hero-row";
import { getBenchQuestionForPage } from "@/lib/bench-question";
import type { Question } from "@/lib/content";
import { rise } from "@/lib/motion";
import { pickBenchQuestion, rollDice } from "@/lib/pick";
import { validateQuestionSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/home")({
  validateSearch: validateQuestionSearch,
  head: () =>
    pageHead(
      "Какво те мъчи днес?",
      "Избери въпрос, хвърли зарчето или отвори „Въпрос към пейката“ и чуй квартала.",
    ),
  component: Home,
});

function Home() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const questions = useQuestions();
  // The selection lives only in this visit: a question id left in the address is never trusted.
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (q) void navigate({ to: "/home", search: {}, replace: true, resetScroll: false });
  }, [q, navigate]);

  return (
    <div className="home-visual pt-[env(safe-area-inset-top,0px)]">
      <AppShell size="wide" header={false}>
        <BrandTitle
          id="bench-title"
          kicker="Кой да те изслуша днес?"
          title="На пейката"
          sub="Пейката пред блока е пълна. Избери при кого да седнеш."
        />
        <PageTitle
          as="h2"
          className="mt-12"
          title="Какво те мъчи днес?"
          sub="Избери въпрос и реши кой от квартала да ти отговори."
        />

        <div className="mt-10">
          {questions.isPending ? (
            <LoadingSkeleton rows={6} />
          ) : questions.isError ? (
            <ErrorState onRetry={() => void questions.refetch()} />
          ) : (
            <HomeContent
              questions={questions.data}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
        </div>
        <HelpLine className="home-footer mt-8" />
      </AppShell>
    </div>
  );
}

function BenchGrid({ question }: { question: Question | null }) {
  const firstRowSize = useHeroRowSize("home");
  return (
    <section aria-labelledby="home-heroes-label" className="space-y-4">
      <p id="home-heroes-label" className="text-center font-quote text-sm italic text-on-backdrop">
        Всички са тук и слушат.
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-5">
        {activeCharacters.map((hero, index) => (
          <li key={hero.id} {...rise(index)}>
            <HeroCard hero={hero} layout="home" eager={index < firstRowSize} carried={question ?? undefined} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function HomeContent({
  questions,
  selectedId,
  onSelect,
}: {
  questions: NonNullable<ReturnType<typeof useQuestions>["data"]>;
  selectedId: string | undefined;
  onSelect: (id: string | undefined) => void;
}) {
  const navigate = useNavigate();
  const [rolling, setRolling] = useState(false);
  const [benchQuestion, setBenchQuestion] = useState<ReturnType<typeof getBenchQuestionForPage>>(null);
  const [trioOpen, setTrioOpen] = useState(false);
  const [trioRound, setTrioRound] = useState(0);
  const [displayedQuestionId, setDisplayedQuestionId] = useState<string>();
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = questions.find((question) => question.id === selectedId);
  const displayedQuestion = questions.find((question) => question.id === displayedQuestionId) ?? benchQuestion;
  const closeTrio = useCallback(() => {
    setTrioOpen(false);
    trigger.current?.focus();
  }, []);
  const refreshTrio = () => setTrioRound((previous) => previous + 1);

  // The card reserves its shell. Size it for wrapped text after mount, before the first paint.
  useLayoutEffect(() => {
    setBenchQuestion(getBenchQuestionForPage(questions));
  }, [questions]);

  useEffect(() => {
    if (!trioOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      closeTrio();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [closeTrio, trioOpen]);

  const roll = () => {
    if (rolling) return;
    if (trioOpen) {
      const next = pickBenchQuestion(questions, displayedQuestion?.id ?? null);
      if (next) setDisplayedQuestionId(next.id);
      return;
    }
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
      <div>
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-10">
          {questions.length > 0 ? (
            <button
              ref={trigger}
              type="button"
              onClick={() => {
                if (trioOpen) closeTrio();
                else {
                  refreshTrio();
                  setTrioOpen(true);
                  trigger.current?.focus();
                }
              }}
              disabled={!displayedQuestion}
              aria-busy={!displayedQuestion}
              aria-expanded={trioOpen}
              aria-controls="question-trio"
              className="relative block w-full -rotate-1 rounded-md bg-secondary px-6 pb-5 pt-8 text-left shadow-lift outline-hidden transition-transform duration-300 enabled:hover:rotate-0 enabled:hover:scale-[1.02] focus-visible:ring-3 focus-visible:ring-ring"
              data-testid="bench-question"
            >
              <Pin
                className="absolute left-1/2 top-2 size-6 -translate-x-1/2 rotate-12 fill-primary text-primary"
                aria-hidden="true"
              />
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Въпрос към пейката
              </span>
              <span className="mt-2 block min-h-[1lh] font-quote text-3xl italic leading-tight wrap-anywhere md:text-4xl">
                {displayedQuestion?.text}
              </span>
              <span className="mt-3 block text-sm text-muted-foreground">
                Питай пейката: виж какво казват трима от квартала
              </span>
            </button>
          ) : null}

          <div className="text-center text-on-backdrop">
            <button
              type="button"
              onClick={roll}
              aria-label="Зарчето: изненадай ме"
              className="mx-auto grid size-24 place-items-center rounded-full bg-accent text-accent-foreground shadow-lift outline-hidden transition-transform duration-300 hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Dices
                className={rolling ? "size-11 animate-dice-shake" : "size-11"}
                aria-hidden="true"
              />
            </button>
            <p className="mt-3 text-xl font-bold leading-none">Зарчето</p>
            <p className="mt-1 font-quote text-base italic">
              Нека кварталът реши.
            </p>
          </div>
        </div>
        <section
          id="question-trio"
          hidden={!trioOpen}
          aria-labelledby="question-trio-title"
          aria-live="polite"
          className="mt-8 min-w-0"
        >
          <SectionTitle id="question-trio-title" title="Пейката отговаря" />
          <QuestionTrio
            questionId={displayedQuestion?.id}
            open={trioOpen}
            round={trioRound}
            onRefresh={refreshTrio}
            onClose={closeTrio}
          />
        </section>
      </div>

      <div className="space-y-10 xl:-mx-36">
        <BenchGrid question={displayedQuestion} />

        <div>
          <SectionTitle title="Избери въпрос" sub="Каквото и да те мъчи, все някой го е питал." />
          <QuestionPicker
            questions={questions}
            selectedId={selectedId}
            onSelect={(question) => {
              onSelect(question.id);
              if (trioOpen) setDisplayedQuestionId(question.id);
            }}
          />
        </div>
      </div>

      <DutyHero question={benchQuestion} />

      {selected ? (
        <div
          className="sticky bottom-3 z-10 rounded-3xl bg-card p-4 shadow-lift"
          data-testid="selected-actions"
        >
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            aria-label="Откажи"
            title="Откажи"
            className="absolute right-2 top-2 grid size-11 place-items-center rounded-full text-muted-foreground outline-hidden transition-colors hover:bg-cream-deep hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <p className="text-sm text-muted-foreground">Избрано:</p>
          <p className="pr-10 font-quote text-lg italic">{selected.text}</p>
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
