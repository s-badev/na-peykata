import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, MessageCirclePlus, Share2, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { BenchLink } from "@/components/BenchLink";
import { ChatHeader, PhraseBubble, QuestionBubble, ReplyBubble, TypingIndicator } from "@/components/chat";
import { HelpLine } from "@/components/HelpLine";
import { QuestionPicker } from "@/components/QuestionPicker";
import { SectionTitle } from "@/components/SectionTitle";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { getCharacter, type Character } from "@/data/characters";
import { useAnswers, useQuestions } from "@/hooks/use-content";
import { pickVariant } from "@/lib/pick";
import { validateChatSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const TYPING_MS = 1200;

export const Route = createFileRoute("/chat/$heroId")({
  validateSearch: validateChatSearch,
  head: ({ params }) => {
    const hero = getCharacter(params.heroId);
    return pageHead(
      hero ? hero.name : "Герой",
      hero ? `${hero.name}, ${hero.role.toLocaleLowerCase("bg")}: „${hero.phrase}“` : "Избери герой от квартала.",
    );
  },
  component: Chat,
});

function Chat() {
  const { heroId } = Route.useParams();
  const { q, a } = Route.useSearch();
  const navigate = useNavigate();
  const hero = getCharacter(heroId);
  const questions = useQuestions();

  if (!hero || !hero.active) {
    return (
      <AppShell>
        <EmptyState title="Този герой още не е на пейката">
          <Link to="/heroes" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
            Избери друг герой
          </Link>
        </EmptyState>
        <HelpLine className="mt-8" />
      </AppShell>
    );
  }

  return (
    <AppShell size="medium">
      <ChatHeader hero={hero} />
      <div className="mt-4">
        {questions.isPending ? (
          <LoadingSkeleton />
        ) : questions.isError ? (
          <ErrorState onRetry={() => void questions.refetch()} />
        ) : q ? (
          <Conversation
            key={`${hero.id}:${q}:${a ?? ""}`}
            hero={hero}
            questionId={q}
            questionText={questions.data.find((question) => question.id === q)?.text}
            answerId={a}
          />
        ) : (
          <>
            <PhraseBubble text={hero.phrase} />
            <SectionTitle className="mt-10 lg:mt-5" title="Избери въпрос" sub="Каквото и да те мъчи, все някой го е питал." />
            <QuestionPicker
              questions={questions.data}
              resultsAboveCategories
              onSelect={(question) =>
                void navigate({ to: "/chat/$heroId", params: { heroId: hero.id }, search: { q: question.id } })
              }
            />
          </>
        )}
      </div>
      <HelpLine className="mt-8" />
    </AppShell>
  );
}

function Conversation({
  hero,
  questionId,
  questionText,
  answerId,
}: {
  hero: Character;
  questionId: string;
  questionText: string | undefined;
  answerId: number | undefined;
}) {
  const answers = useAnswers(questionId);
  // The pause is for charm only: the reply is already written.
  const [typing, setTyping] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setTyping(false), TYPING_MS);
    return () => clearTimeout(timer);
  }, []);

  const answer = useMemo(() => {
    if (!answers.data) return null;
    const carried = answers.data.find((item) => item.id === answerId && item.heroId === hero.id);
    return carried ?? pickVariant(answers.data, hero.id);
  }, [answerId, answers.data, hero.id]);

  if (!questionText) {
    return (
      <EmptyState title="Този въпрос вече го няма">
        <Link
          to="/chat/$heroId"
          params={{ heroId: hero.id }}
          search={{}}
          className="inline-flex min-h-11 items-center font-semibold text-primary underline"
        >
          Избери друг въпрос
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-end">
        <QuestionBubble text={questionText} />
        <Button
          asChild
          variant="ghost"
          className="min-h-11 rounded-full border border-primary/30 bg-background/90 text-[15px] font-semibold text-primary hover:bg-cream-deep hover:text-primary"
        >
          <Link to="/chat/$heroId" params={{ heroId: hero.id }} search={{}}>
            Смени въпроса
          </Link>
        </Button>
      </div>
      {answers.isError ? (
        <ErrorState onRetry={() => void answers.refetch()} />
      ) : typing || answers.isPending ? (
        <TypingIndicator name={hero.name} />
      ) : answer ? (
        <>
          <ReplyBubble
            reply={answer.reply}
            quote={answer.quote}
            replyClassName="leading-[1.55] wrap-anywhere md:text-[18px]"
          />
          <div className="mt-2 grid gap-3">
            <Button asChild size="touch">
              <Link to="/share" search={{ q: questionId, hero: hero.id, a: answer.id }}>
                <Share2 aria-hidden="true" />
                Сподели
              </Link>
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button asChild size="touch" variant="secondary" className="bg-card shadow-soft hover:bg-secondary">
                <Link to="/heroes" search={{ q: questionId }}>
                  <Users aria-hidden="true" />
                  Питай друг герой
                </Link>
              </Button>
              <Button asChild size="touch" variant="secondary" className="bg-card shadow-soft hover:bg-secondary">
                <Link to="/chat/$heroId" params={{ heroId: hero.id }} search={{}}>
                  <MessageCirclePlus aria-hidden="true" />
                  Нов въпрос
                </Link>
              </Button>
              <Button
                asChild
                size="touch"
                variant="secondary"
                className="col-span-2 bg-background shadow-row hover:bg-cream-deep"
              >
                <BenchLink>
                  <ArrowLeft aria-hidden="true" />
                  Обратно към пейката
                </BenchLink>
              </Button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState title={`${hero.name} още няма отговор на този въпрос`}>
          <Link to="/heroes" search={{ q: questionId }} className="inline-flex min-h-11 items-center font-semibold text-primary underline">
            Питай друг герой
          </Link>
        </EmptyState>
      )}
    </div>
  );
}
