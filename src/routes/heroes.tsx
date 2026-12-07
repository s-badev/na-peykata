import { createFileRoute, Link } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { HelpLine } from "@/components/HelpLine";
import { HeroCard } from "@/components/HeroCard";
import { Leaderboard } from "@/components/Leaderboard";
import { PageTitle, SectionTitle } from "@/components/SectionTitle";
import { activeCharacters } from "@/data/characters";
import { useQuestions } from "@/hooks/use-content";
import { useHeroRowSize } from "@/hooks/use-hero-row";
import { rise } from "@/lib/motion";
import { carriedQuestion, validateQuestionSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/heroes")({
  validateSearch: validateQuestionSearch,
  head: () =>
    pageHead("Героите на квартала", "Избери кой да те изслуша и виж класацията на най-харесваните герои."),
  component: Heroes,
});

// Flex rows instead of a grid, so a last row with fewer cards sits in the centre.
const row = "flex flex-wrap justify-center gap-4 sm:gap-6";
const half = "w-[calc((100%-1rem)/2)]";

function Heroes() {
  const { q } = Route.useSearch();
  const firstRowSize = useHeroRowSize("selection");
  // Hero cards carry the question only while this note about it is on screen.
  const carried = carriedQuestion(q, useQuestions().data);
  return (
    <AppShell size="xwide">
      <PageTitle title="Кой да те изслуша днес?" sub="Пейката пред блока е пълна. Избери при кого да седнеш." />
      {carried ? (
        <div
          className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-3xl bg-card px-5 py-3 shadow-soft"
          data-testid="carried-question"
        >
          <p className="min-w-0 font-quote text-lg italic">Питаш: «{carried.text}»</p>
          <Link
            to="/heroes"
            search={{}}
            replace
            resetScroll={false}
            className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline underline-offset-4"
          >
            Смени въпроса
          </Link>
        </div>
      ) : null}

      <section aria-labelledby="on-bench" className="mt-10">
        <SectionTitle id="on-bench" title="На пейката" sub="Всички са тук и слушат." />
        <ul className={row}>
          {activeCharacters.map((hero, index) => (
            <li key={hero.id} {...rise(index, `flex ${half} sm:max-[1099px]:w-[calc((100%-3rem)/3)] min-[1100px]:w-[calc((100%-4.5rem)/4)]`)}>
              <HeroCard hero={hero} carried={carried} eager={index < firstRowSize} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-[928px]">
        <Leaderboard />
      </div>
      <HelpLine className="mt-10" />
    </AppShell>
  );
}
