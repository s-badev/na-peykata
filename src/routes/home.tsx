import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Dices, Sun, Users } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { HelpLine } from "@/components/HelpLine";
import { QuestionPicker } from "@/components/QuestionPicker";
import { ErrorState, LoadingSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { characters } from "@/data/characters";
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
    <AppShell>
      <h1 className="font-display text-5xl leading-none">Какво те мъчи днес?</h1>
      <p className="mt-1 text-muted-foreground">Избери въпрос и реши кой да ти отговори.</p>

      <div className="mt-5">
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
  const daily = questionOfTheDay(questions, new Date());
  const selected = questions.find((question) => question.id === selectedId);

  return (
    <div className="space-y-5">
      {daily ? (
        <Link
          to="/council"
          search={{ q: daily.id }}
          className="block rounded-3xl bg-primary p-5 text-primary-foreground shadow-soft"
          data-testid="daily-question"
        >
          <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide">
            <Sun className="size-4" aria-hidden="true" />
            Въпрос на деня
          </span>
          <span className="mt-2 block font-display text-4xl leading-none">{daily.text}</span>
          <span className="mt-2 block text-sm">Виж какво казват трима от квартала</span>
        </Link>
      ) : null}

      <Button
        variant="outline"
        size="touch"
        className="w-full border-2 border-border bg-card"
        onClick={() => {
          const roll = rollDice(questions, characters);
          if (roll) {
            void navigate({
              to: "/chat/$heroId",
              params: { heroId: roll.hero.id },
              search: { q: roll.question.id },
            });
          }
        }}
      >
        <Dices aria-hidden="true" />
        Зарчето: изненадай ме
      </Button>

      <div>
        <h2 className="mb-3 font-display text-4xl">Избери въпрос</h2>
        <QuestionPicker
          questions={questions}
          selectedId={selectedId}
          onSelect={(question) => onSelect(question.id)}
        />
      </div>

      {selected ? (
        <div className="sticky bottom-3 z-10 rounded-3xl border border-border bg-card p-4 shadow-soft" data-testid="selected-actions">
          <p className="text-sm text-muted-foreground">Избрано:</p>
          <p className="font-semibold">{selected.text}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Button asChild size="touch">
              <Link to="/heroes" search={{ q: selected.id }}>
                Избери герой
              </Link>
            </Button>
            <Button asChild size="touch" variant="outline" className="border-2 border-primary text-primary">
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
