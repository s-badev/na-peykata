import {
  Annoyed,
  Beer,
  Briefcase,
  Building2,
  Car,
  CloudSun,
  Coffee,
  Flame,
  GraduationCap,
  Heart,
  HeartCrack,
  Home,
  PartyPopper,
  Plane,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";

/**
 * `chip` is the short name on the category tile (always one line), `icon` the picture above it,
 * `dot` the category colour: the dot on question rows and the icon on the tile.
 */
export const categories = [
  { id: "rabota", label: "Работа", chip: "Работа", icon: Briefcase, dot: "bg-navy" },
  { id: "vrazki", label: "Връзки", chip: "Връзки", icon: HeartCrack, dot: "bg-rose" },
  { id: "semeystvo", label: "Семейство", chip: "Семейство", icon: Users, dot: "bg-emerald" },
  { id: "priyateli", label: "Приятели", chip: "Приятели", icon: Beer, dot: "bg-accent" },
  { id: "pari", label: "Пари", chip: "Пари", icon: Wallet, dot: "bg-primary" },
  { id: "nastroenie", label: "Настроение", chip: "Настроение", icon: CloudSun, dot: "bg-foreground" },
  { id: "bulgarsko", label: "Български въпроси", chip: "Българско", icon: Coffee, dot: "bg-emerald" },
  { id: "chuzhbina", label: "Далеч от България", chip: "Чужбина", icon: Plane, dot: "bg-navy" },
  { id: "lyubov", label: "Любов и срещи", chip: "Любов", icon: Heart, dot: "bg-rose" },
  { id: "bashte", label: "Учене и бъдеще", chip: "Бъдеще", icon: GraduationCap, dot: "bg-accent" },
  { id: "dom", label: "Дом и съседи", chip: "Дом", icon: Home, dot: "bg-emerald" },
  { id: "samochuvstvie", label: "Увереност", chip: "Увереност", icon: Sparkles, dot: "bg-primary" },
  { id: "telefon", label: "Телефон и мрежи", chip: "Телефон", icon: Smartphone, dot: "bg-navy" },
  { id: "kolata", label: "Колата и пътят", chip: "Колата", icon: Car, dot: "bg-emerald" },
  { id: "neudobno", label: "Неудобни ситуации", chip: "Неудобно", icon: Annoyed, dot: "bg-rose" },
  { id: "svalki", label: "Свалки и флирт", chip: "Свалки", icon: Flame, dot: "bg-accent" },
  { id: "prazdnici", label: "Празници и роднини", chip: "Празници", icon: PartyPopper, dot: "bg-primary" },
  { id: "susedi", label: "Съседи и входът", chip: "Съседи", icon: Building2, dot: "bg-navy" },
] as const;

export function categoryLabel(id: string): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export function categoryDot(id: string): string {
  return categories.find((c) => c.id === id)?.dot ?? "bg-muted-foreground";
}

const SEARCH_ALIASES: Partial<Record<string, string>> = { prazdnici: "празник" };
const CATEGORY_SEARCH_TEXT = new Map<string, string>(
  categories.map(({ id, label, chip }) => [
    id,
    `${label} ${chip} ${SEARCH_ALIASES[id] ?? ""}`.toLocaleLowerCase("bg"),
  ]),
);

export function categoryMatchesSearch(id: string, needle: string): boolean {
  return CATEGORY_SEARCH_TEXT.get(id)?.includes(needle) ?? false;
}

/** Text-colour twin of a `dot` class, for the icon on a category tile. */
const ICON_COLOUR: Record<string, string> = {
  "bg-navy": "text-navy",
  "bg-rose": "text-rose",
  "bg-emerald": "text-emerald",
  "bg-accent": "text-accent",
  "bg-primary": "text-primary",
  "bg-foreground": "text-foreground",
};

export function categoryIconColour(dot: string): string {
  return ICON_COLOUR[dot] ?? "text-muted-foreground";
}
