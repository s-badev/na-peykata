// Only question, hero and answer ids travel in the address; never anything a visitor typed.
export function validateQuestionSearch(search: Record<string, unknown>): { q?: string } {
  const q = search["q"];
  return typeof q === "string" && q.length > 0 ? { q } : {};
}

function validAnswerId(value: unknown): number | undefined {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

export function validateChatSearch(search: Record<string, unknown>): { q?: string; a?: number } {
  const question = validateQuestionSearch(search);
  const a = validAnswerId(search["a"]);
  return question.q && a !== undefined ? { ...question, a } : question;
}

export function validateShareSearch(search: Record<string, unknown>): {
  q?: string;
  hero?: string;
  a?: number;
} {
  const result: { q?: string; hero?: string; a?: number } = {};
  const q = search["q"];
  const hero = search["hero"];
  const a = validAnswerId(search["a"]);
  if (typeof q === "string" && q.length > 0) result.q = q;
  if (typeof hero === "string" && hero.length > 0) result.hero = hero;
  if (a !== undefined) result.a = a;
  return result;
}

/**
 * The question brought to the hero picker ("Питай друг герой"), when it is still in the list.
 */
export function carriedQuestion<T extends { id: string }>(
  q: string | undefined,
  questions: readonly T[] | undefined,
): T | undefined {
  return q ? questions?.find((question) => question.id === q) : undefined;
}

/** Carry the question and, when explicitly selected, its answer variant into chat. */
export function heroChatSearch(carried?: { id: string }, answerId?: number): { q?: string; a?: number } {
  if (!carried) return {};
  return answerId === undefined ? { q: carried.id } : { q: carried.id, a: answerId };
}
