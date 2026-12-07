import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Share2 } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { ChatHeader, ReplyBubble, TypingIndicator } from "@/components/chat";
import { HelpLine } from "@/components/HelpLine";
import { QuestionPicker } from "@/components/QuestionPicker";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/states";
import { VotePanel } from "@/components/VotePanel";
import { characters } from "@/data/characters";
import { useAnswers, useQuestions } from "@/hooks/use-content";
import { pickHeroes, pickVariant } from "@/lib/pick";
import { validateQuestionSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/council")({
  validateSearch: validateQuestionSearch,
  head: () =>
    pageHead(
      "Съвет на квартала",
      "Трима герои отговарят на един въпрос. Гласувай кой се справи най-добре.",
    ),
  component: Council,
});

function Council() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const questions = useQuestions();
  const question = questions.data?.find((item) => item.id === q);

  return (
    <AppShell size="wide">
      <p className="text-sm font-semibold uppercase tracking-wide text-on-backdrop">
        Съвет на квартала
      </p>
      {questions.isPending ? (
        <div className="mt-3">
          <LoadingSkeleton />
        </div>
      ) : questions.isError ? (
        <div className="mt-3">
          <ErrorState onRetry={() => void questions.refetch()} />
        </div>
      ) : q && question ? (
        <>
          <h1 className="font-display text-[40px] font-extrabold leading-none text-on-backdrop md:text-[56px]">{question.text}</h1>
          <CouncilAnswers key={q} questionId={q} />
        </>
      ) : (
        <div>
          <h1 className="mb-4 font-display text-[40px] font-extrabold leading-none text-on-backdrop md:text-[56px]">
            За какво да се събере кварталът?
          </h1>
          <QuestionPicker
            questions={questions.data}
            onSelect={(item) => void navigate({ to: "/council", search: { q: item.id } })}
          />
        </div>
      )}
      <HelpLine className="mt-8" />
    </AppShell>
  );
}

function CouncilAnswers({ questionId }: { questionId: string }) {
  const answers = useAnswers(questionId);
  // Three different heroes, chosen once per visit to this question (browser-only, after the age gate).
  const [heroes] = useState(() => pickHeroes(characters, 3));
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [typing, setTyping] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setTyping(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Fix one variant per hero once the answers arrive, so re-renders never swap the text.
  useEffect(() => {
    if (!answers.data) return;
    const next: Record<string, number> = {};
    for (const hero of heroes) {
      const answer = pickVariant(answers.data, hero.id);
      if (answer) next[hero.id] = answer.id;
    }
    setPicked(next);
  }, [answers.data, heroes]);

  if (answers.isError) {
    return (
      <div className="mt-4">
        <ErrorState onRetry={() => void answers.refetch()} />
      </div>
    );
  }

  const ready = !typing && !answers.isPending;

  return (
    <>
      <div className="mt-6 grid gap-8 md:grid-cols-3 md:items-stretch md:gap-5">
        {heroes.map((hero, index) => {
          const answer = answers.data?.find((item) => item.id === picked[hero.id]);
          return (
            <article
              key={hero.id}
              className="animate-rise space-y-4 md:flex md:flex-col md:space-y-0 md:gap-4 md:[&>header]:shrink-0"
              style={{ animationDelay: `${index * 60}ms` }}
              data-testid="council-answer"
            >
              <ChatHeader hero={hero} compact />
              {!ready ? (
                <TypingIndicator name={hero.name} />
              ) : answer ? (
                <>
                  <ReplyBubble reply={answer.reply} quote={answer.quote} stretch />
                  <Link
                    to="/share"
                    search={{ q: questionId, hero: hero.id, a: answer.id }}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-on-backdrop underline underline-offset-4 md:shrink-0"
                  >
                    <Share2 className="size-4" aria-hidden="true" />
                    Сподели отговора на {hero.name}
                  </Link>
                </>
              ) : (
                <EmptyState title={`${hero.name} още няма отговор на този въпрос`} />
              )}
            </article>
          );
        })}
      </div>
      {ready ? <VotePanel questionId={questionId} heroes={heroes} /> : null}
    </>
  );
}
