import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { HelpLine } from "@/components/HelpLine";
import { HeroCard } from "@/components/HeroCard";
import { Leaderboard } from "@/components/Leaderboard";
import { PageTitle, SectionTitle } from "@/components/SectionTitle";
import { activeCharacters, characters } from "@/data/characters";
import { rise } from "@/lib/motion";
import { validateQuestionSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/heroes")({
  validateSearch: validateQuestionSearch,
  head: () =>
    pageHead("Героите на квартала", "Избери кой да те изслуша и виж класацията на най-харесваните герои."),
  component: Heroes,
});

const soonCharacters = characters.filter((hero) => !hero.active);

// Flex rows instead of a grid, so a last row with fewer cards sits in the centre.
const row = "flex flex-wrap justify-center gap-4 md:gap-6";
const half = "w-[calc((100%-1rem)/2)]";
const third = "md:w-[calc((100%-3rem)/3)]";

function Heroes() {
  const { q } = Route.useSearch();
  return (
    <AppShell size="xwide">
      <PageTitle title="Кой да те изслуша днес?" sub="Пейката пред блока е пълна. Избери при кого да седнеш." />

      <section aria-labelledby="on-bench" className="mt-10">
        <SectionTitle id="on-bench" title="На пейката" sub="Тези петима са тук и слушат." />
        <ul className={row}>
          {activeCharacters.map((hero, index) => (
            <li key={hero.id} {...rise(index, `flex ${half} md:max-[1099px]:w-[calc((100%-3rem)/3)] min-[1100px]:w-[calc((100%-6rem)/5)]`)}>
              <HeroCard hero={hero} questionId={q} eager={index < 4} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="soon-bench" className="mx-auto mt-10 max-w-[760px]">
        <SectionTitle id="soon-bench" title="Скоро на пейката" sub="Още трима са на път." />
        <ul className={row}>
          {soonCharacters.map((hero) => (
            <li key={hero.id} className={`flex ${half} ${third}`}>
              <HeroCard hero={hero} />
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
