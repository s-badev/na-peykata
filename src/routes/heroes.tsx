import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { HelpLine } from "@/components/HelpLine";
import { HeroCard } from "@/components/HeroCard";
import { Leaderboard } from "@/components/Leaderboard";
import { characters } from "@/data/characters";
import { validateQuestionSearch } from "@/lib/search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/heroes")({
  validateSearch: validateQuestionSearch,
  head: () =>
    pageHead("Героите на квартала", "Избери кой да те изслуша и виж класацията на най-харесваните герои."),
  component: Heroes,
});

function Heroes() {
  const { q } = Route.useSearch();
  return (
    <AppShell size="wide">
      <h1 className="font-display text-6xl leading-none md:text-7xl">Кой да те изслуша днес?</h1>
      <p className="mt-2 text-lg text-muted-foreground">Пейката пред блока е пълна. Избери при кого да седнеш.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
        {characters.map((hero, index) => (
          <li key={hero.id} className="animate-rise" style={{ animationDelay: `${index * 60}ms` }}>
            <HeroCard hero={hero} questionId={q} eager={index < 4} />
          </li>
        ))}
      </ul>
      <Leaderboard />
      <HelpLine className="mt-10" />
    </AppShell>
  );
}
