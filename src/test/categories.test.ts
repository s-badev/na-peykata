import { describe, expect, it } from "vitest";

import { categories } from "@/data/categories";
import { visibleQuestions } from "@/lib/pick";

const questions = categories.flatMap((category) =>
  Array.from({ length: 6 }, (_, index) => {
    const n = index + 1;
    return {
      id: `${category.id}-${n}`,
      category: category.id,
      text: `${category.label} въпрос ${n}`,
    };
  }),
);

describe("Категории", () => {
  it("are sixteen, with the four new categories after samochuvstvie and no „Всички“", () => {
    expect(categories.map((c) => c.id)).toEqual([
      "rabota",
      "vrazki",
      "semeystvo",
      "priyateli",
      "pari",
      "nastroenie",
      "bulgarsko",
      "chuzhbina",
      "lyubov",
      "bashte",
      "dom",
      "samochuvstvie",
      "telefon",
      "kolata",
      "neudobno",
      "svalki",
    ]);
    expect(categories.slice(8).map((c) => [c.label, c.chip])).toEqual([
      ["Любов и срещи", "Любов"],
      ["Учене и бъдеще", "Бъдеще"],
      ["Дом и съседи", "Дом"],
      ["Увереност", "Увереност"],
      ["Телефон и мрежи", "Телефон"],
      ["Колата и пътят", "Колата"],
      ["Неудобни ситуации", "Неудобно"],
      ["Свалки и флирт", "Свалки"],
    ]);
    expect(categories.map((c): string => c.chip)).not.toContain("Всички");
  });

  it("have a short one-word tile name and an icon each", () => {
    expect(categories.map((c): string => c.chip)).toEqual([
      "Работа",
      "Връзки",
      "Семейство",
      "Приятели",
      "Пари",
      "Настроение",
      "Българско",
      "Чужбина",
      "Любов",
      "Бъдеще",
      "Дом",
      "Увереност",
      "Телефон",
      "Колата",
      "Неудобно",
      "Свалки",
    ]);
    expect(categories.map((c) => c.icon.displayName ?? c.icon.name)).toEqual([
      "Briefcase",
      "HeartCrack",
      "Users",
      "Beer",
      "Wallet",
      "CloudSun",
      "Coffee",
      "Plane",
      "Heart",
      "GraduationCap",
      "House",
      "Sparkles",
      "Smartphone",
      "Car",
      "Annoyed",
      "Flame",
    ]);
    expect(categories.find((c) => c.id === "bulgarsko")?.label).toBe("Български въпроси");
    expect(categories.find((c) => c.id === "chuzhbina")?.label).toBe("Далеч от България");
  });

  it("use different dot colours for neighbouring categories", () => {
    categories.slice(1).forEach((category, index) => {
      expect(category.dot, category.id).not.toBe(categories[index]?.dot);
    });
  });
});

describe("Избор на въпрос", () => {
  it("lists nothing until a chip is open or something is typed", () => {
    expect(visibleQuestions(questions, null, "")).toEqual([]);
    expect(visibleQuestions(questions, null, "   ")).toEqual([]);
  });

  it("lists only the six questions of the open category", () => {
    const shown = visibleQuestions(questions, "telefon", "");
    expect(shown.map((q) => q.id)).toEqual([
      "telefon-1",
      "telefon-2",
      "telefon-3",
      "telefon-4",
      "telefon-5",
      "telefon-6",
    ]);
  });

  it("searches every category, whichever chip is open", () => {
    const shown = visibleQuestions(questions, "dom", "ВЪПРОС 2");
    expect(shown.map((q) => q.category)).toEqual(categories.map((c) => c.id));
    expect(visibleQuestions(questions, "dom", "неудобни").map((q) => q.category)).toEqual(
      Array(6).fill("neudobno"),
    );
  });
});
