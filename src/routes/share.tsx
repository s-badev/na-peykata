import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, Share2 } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { HelpLine } from "@/components/HelpLine";
import { ShareCard } from "@/components/ShareCard";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/states";
import { Button } from "@/components/ui/button";
import { getCharacter } from "@/data/characters";
import { useAnswers, useQuestions } from "@/hooks/use-content";
import { canvasToBlob, downloadBlob, shareOrDownload, type ShareCardData } from "@/lib/share-image";
import { validateShareSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/share")({
  validateSearch: validateShareSearch,
  head: () => pageHead("Сподели отговора", "Запази или сподели картичка с цитат от героя."),
  component: Share,
});

function Share() {
  const { q, hero: heroId, a } = Route.useSearch();
  const hero = heroId ? getCharacter(heroId) : undefined;
  const questions = useQuestions();
  const answers = useAnswers(q);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  const question = questions.data?.find((item) => item.id === q);
  const mine = (answers.data ?? []).filter((item) => item.heroId === heroId);
  const answer = mine.find((item) => item.id === a) ?? mine[0];

  const quote = answer?.quote;
  const questionText = question?.text;
  const data = useMemo<ShareCardData | null>(
    () =>
      hero && quote && questionText
        ? {
            question: questionText,
            quote,
            name: hero.name,
            role: hero.role,
            frameColor: hero.frameColor,
            portrait: hero.portrait,
          }
        : null,
    [hero, quote, questionText],
  );

  const exportImage = async (mode: "share" | "download") => {
    const canvas = canvasRef.current;
    if (!canvas || !hero) return;
    setFailed(false);
    try {
      const blob = await canvasToBlob(canvas);
      const filename = `kvartal-${hero.id}.png`;
      if (mode === "share") await shareOrDownload(blob, filename, hero.name);
      else downloadBlob(blob, filename);
    } catch {
      setFailed(true);
    }
  };

  const missing = !q || !hero;
  return (
    <AppShell size="medium">
      <h1 className="font-display text-[40px] font-extrabold leading-none text-on-backdrop md:text-[56px]">Сподели</h1>
      <div className="mt-4">
        {missing ? (
          <EmptyState title="Няма какво да споделим още">
            <Link to="/home" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
              Избери въпрос
            </Link>
          </EmptyState>
        ) : questions.isPending || answers.isPending ? (
          <LoadingSkeleton rows={5} />
        ) : questions.isError || answers.isError ? (
          <ErrorState
            onRetry={() => {
              void questions.refetch();
              void answers.refetch();
            }}
          />
        ) : data ? (
          <div className="mx-auto max-w-md space-y-4">
            <ShareCard ref={canvasRef} data={data} onReady={onReady} />
            <div className="grid grid-cols-2 gap-2">
              <Button size="touch" disabled={!ready} onClick={() => void exportImage("share")}>
                <Share2 aria-hidden="true" />
                Сподели
              </Button>
              <Button
                size="touch"
                variant="secondary"
                className="bg-card shadow-soft hover:bg-secondary"
                disabled={!ready}
                onClick={() => void exportImage("download")}
              >
                <Download aria-hidden="true" />
                Изтегли
              </Button>
            </div>
            {failed ? (
              <p role="alert" className="rounded-md bg-card px-3 py-2 text-sm font-semibold text-destructive">
                Картичката не се запази. Опитай пак.
              </p>
            ) : null}
            <Link
              to="/chat/$heroId"
              params={{ heroId: hero.id }}
              search={{ q }}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-on-backdrop underline underline-offset-4"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Назад към отговора
            </Link>
          </div>
        ) : (
          <EmptyState title="Този отговор вече го няма">
            <Link to="/home" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
              Избери друг въпрос
            </Link>
          </EmptyState>
        )}
      </div>
      <HelpLine className="mt-8" />
    </AppShell>
  );
}
