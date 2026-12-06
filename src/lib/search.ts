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
