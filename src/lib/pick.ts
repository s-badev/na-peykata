import { categoryMatchesSearch } from "@/data/categories";

// Pure picking rules. Callers pass the data in, so these stay easy to test.
type Random = () => number;

const DAY_MS = 86_400_000;
const START = Date.UTC(2026, 0, 1);

/** Whole days from 2026-01-01 to the visitor's local calendar date. */
export function daysSinceStart(date: Date): number {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((today - START) / DAY_MS);
}

function pickByDate<T>(items: readonly T[], date: Date): T | null {
  const count = items.length;
  if (count === 0) return null;
  const index = ((daysSinceStart(date) % count) + count) % count;
  return items[index] ?? null;
}

/** "Въпрос на деня": (days since 2026-01-01) % number of active questions, in their set order. */
export function questionOfTheDay<T>(activeQuestions: readonly T[], date: Date): T | null {
  return pickByDate(activeQuestions, date);
}

/** One active hero per local calendar day, in roster order. */
export function dutyHeroOfTheDay<T>(activeHeroes: readonly T[], date: Date): T | null {
  return pickByDate(activeHeroes, date);
}

/** Uniform among the eligible heroes, skipping the previous one whenever possible. */
export function pickDutyHero<T extends string>(
  pool: readonly T[],
  lastId: string | null,
  random: Random = Math.random,
): T | null {
  const eligible = pool.length > 1 ? pool.filter((id) => id !== lastId) : pool;
  return pickRandom(eligible, random);
}

export function pickRandom<T>(items: readonly T[], random: Random = Math.random): T | null {
  if (items.length === 0) return null;
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))] ?? null;
}

/** Up to `count` different active heroes in random order. */
export function pickHeroes<T extends { active: boolean }>(
  heroes: readonly T[],
  count = 3,
  random: Random = Math.random,
): T[] {
  const pool = heroes.filter((hero) => hero.active);
  const picked: T[] = [];
  while (picked.length < count && pool.length > 0) {
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    const [hero] = pool.splice(index, 1);
    if (hero) picked.push(hero);
  }
  return picked;
}

/** One of the hero's answers; a random one when several variants exist. */
export function pickVariant<T extends { heroId: string }>(
  answers: readonly T[],
  heroId: string,
  random: Random = Math.random,
): T | null {
  return pickRandom(
    answers.filter((answer) => answer.heroId === heroId),
    random,
  );
}

/** "Зарчето": a random question and a random active hero. */
export function rollDice<Q, H extends { active: boolean }>(
  questions: readonly Q[],
  heroes: readonly H[],
  random: Random = Math.random,
): { question: Q; hero: H } | null {
  const question = pickRandom(questions, random);
  const hero = pickRandom(
    heroes.filter((h) => h.active),
    random,
  );
  return question && hero ? { question, hero } : null;
}

/**
 * The picker searches question text and category names across the whole list. With no search,
 * it shows the open category, or nothing if no category is open.
 */
export function visibleQuestions<T extends { category: string; text: string }>(
  questions: readonly T[],
  category: string | null,
  search: string,
): T[] {
  const needle = search.trim().toLocaleLowerCase("bg");
  if (needle !== "") {
    return questions.filter(
      (q) => q.text.toLocaleLowerCase("bg").includes(needle) || categoryMatchesSearch(q.category, needle),
    );
  }
  if (category === null) return [];
  return questions.filter((q) => q.category === category);
}
