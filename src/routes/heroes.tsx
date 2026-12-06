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
    <AppShell>
      <h1 className="font-display text-5xl leading-none">Кой да те изслуша?</h1>
      <p className="mt-1 text-muted-foreground">Избери герой от квартала.</p>
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {characters.map((hero) => (
          <li key={hero.id}>
            <HeroCard hero={hero} questionId={q} />
          </li>
        ))}
      </ul>
      <Leaderboard />
      <HelpLine className="mt-8" />
    </AppShell>
  );
}
