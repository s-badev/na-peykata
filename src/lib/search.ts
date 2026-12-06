// Only question, hero and answer ids travel in the address; never anything a visitor typed.
export function validateQuestionSearch(search: Record<string, unknown>): { q?: string } {
  const q = search["q"];
  return typeof q === "string" && q.length > 0 ? { q } : {};
}

export function validateShareSearch(search: Record<string, unknown>): {
  q?: string;
  hero?: string;
  a?: number;
} {
  const result: { q?: string; hero?: string; a?: number } = {};
  const q = search["q"];
  const hero = search["hero"];
  const a = Number(search["a"]);
  if (typeof q === "string" && q.length > 0) result.q = q;
  if (typeof hero === "string" && hero.length > 0) result.hero = hero;
  if (Number.isInteger(a) && a > 0) result.a = a;
  return result;
}

/**
 * The question a hero card may carry into the chat: only the one the visitor explicitly brought
 * along ("Питай друг герой"), and only when it is still in the list. A hero tap never opens an
 * answer by surprise, so everything else opens the chat with the question picker.
 */
export function carriedQuestion<T extends { id: string }>(
  q: string | undefined,
  questions: readonly T[] | undefined,
): T | undefined {
  return q ? questions?.find((question) => question.id === q) : undefined;
}

/** Search params for a link to a hero's chat: empty unless a question is explicitly carried. */
export function heroChatSearch(carried?: { id: string } | undefined): { q?: string } {
  return carried ? { q: carried.id } : {};
}
