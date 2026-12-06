/** `chip` is the short name on the filter chips; `dot` is the colour of the dot on question rows. */
export const categories = [
  { id: "rabota", label: "Работа", chip: "Работа", dot: "bg-navy" },
  { id: "vrazki", label: "Връзки", chip: "Връзки", dot: "bg-rose" },
  { id: "semeystvo", label: "Семейство", chip: "Семейство", dot: "bg-emerald" },
  { id: "priyateli", label: "Приятели", chip: "Приятели", dot: "bg-accent" },
  { id: "pari", label: "Пари", chip: "Пари", dot: "bg-primary" },
  { id: "nastroenie", label: "Настроение", chip: "Настроение", dot: "bg-foreground" },
  { id: "bulgarsko", label: "Български въпроси", chip: "Български въпроси", dot: "bg-emerald" },
  { id: "chuzhbina", label: "Далеч от България", chip: "Далеч от дома", dot: "bg-navy" },
  { id: "lyubov", label: "Любов и срещи", chip: "Любов", dot: "bg-rose" },
  { id: "bashte", label: "Учене и бъдеще", chip: "Бъдеще", dot: "bg-accent" },
  { id: "dom", label: "Дом и съседи", chip: "Дом", dot: "bg-emerald" },
  { id: "samochuvstvie", label: "Самочувствие", chip: "Самочувствие", dot: "bg-primary" },
] as const;

export function categoryLabel(id: string): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export function categoryDot(id: string): string {
  return categories.find((c) => c.id === id)?.dot ?? "bg-muted-foreground";
}
