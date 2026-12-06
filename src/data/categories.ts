export const categories = [
  { id: "rabota", label: "Работа" },
  { id: "vrazki", label: "Връзки" },
  { id: "semeystvo", label: "Семейство" },
  { id: "priyateli", label: "Приятели" },
  { id: "pari", label: "Пари" },
  { id: "nastroenie", label: "Настроение" },
  { id: "bulgarsko", label: "Български въпроси" },
  { id: "chuzhbina", label: "Далеч от България" },
] as const;

export function categoryLabel(id: string): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}
