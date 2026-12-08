import { categoryMatchesSearch } from "@/data/categories";

// Pure picking rules. Callers pass the data in, so these stay easy to test.
type Random = () => number;

/** "Въпрос към пейката": any active question, skipping the previous one when possible. */
export function pickBenchQuestion<T extends { id: string }>(
  activeQuestions: readonly T[],
  lastId: string | null,
  random: Random = Math.random,
): T | null {
  const eligible =
    activeQuestions.length > 1
      ? activeQuestions.filter(({ id }) => id !== lastId)
      : activeQuestions;
  return pickRandom(eligible, random);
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

/** Index of a random thought, skipping the last index when another is available. */
export function pickDutyThought(
  thoughts: readonly string[],
  lastIndex: number | null,
  random: Random = Math.random,
): number | null {
  const indexes = thoughts.map((_, index) => index);
  return pickRandom(
    indexes.length > 1 ? indexes.filter((index) => index !== lastIndex) : indexes,
    random,
  );
}

/** Give each scene except the last one an equal chance to appear on reload. */
export function pickBenchScene(
  count: number,
  lastIndex: number | null,
  random: Random = Math.random,
): number | null {
  if (count < 1) return null;
  if (count === 1) return 0;
  const skipLast =
    lastIndex !== null && Number.isInteger(lastIndex) && lastIndex >= 0 && lastIndex < count;
  const index = Math.floor(random() * (skipLast ? count - 1 : count));
  return skipLast && index >= lastIndex ? index + 1 : index;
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

/** Pick up to three active heroes, repeating the smallest possible number from the last trio. */
export function pickTrio<T extends { id: string; active: boolean }>(
  candidates: readonly T[],
  previousIds: readonly string[],
  random: Random = Math.random,
): T[] {
  const active = [...new Map(candidates.filter(({ active }) => active).map((hero) => [hero.id, hero])).values()];
  const previous = new Set(previousIds);
  const fresh = pickHeroes(active.filter(({ id }) => !previous.has(id)), 3, random);
  if (fresh.length === 3) return fresh;
  return [...fresh, ...pickHeroes(active.filter(({ id }) => previous.has(id)), 3 - fresh.length, random)];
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
      (q) =>
        q.text.toLocaleLowerCase("bg").includes(needle) ||
        categoryMatchesSearch(q.category, needle),
    );
  }
  if (category === null) return [];
  return questions.filter((q) => q.category === category);
}
