import { describe, expect, it } from "vitest";

import { categories } from "@/data/categories";
import { visibleQuestions } from "@/lib/pick";

const questions = categories.flatMap((category) =>
  [1, 2, 3, 4].map((n) => ({ id: `${category.id}-${n}`, category: category.id, text: `${category.label} въпрос ${n}` })),
);

describe("Категории", () => {
  it("are twelve, with the four new ones after chuzhbina and no „Всички“", () => {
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
    ]);
    expect(categories.slice(8).map((c) => [c.label, c.chip])).toEqual([
      ["Любов и срещи", "Любов"],
      ["Учене и бъдеще", "Бъдеще"],
      ["Дом и съседи", "Дом"],
      ["Самочувствие", "Самочувствие"],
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
      "Самочувствие",
    ]);
    expect(categories.map((c) => c.icon.displayName ?? c.icon.name)).toEqual(
      ["Briefcase", "HeartCrack", "Users", "Beer", "Wallet", "CloudSun", "Coffee", "Plane", "Heart", "GraduationCap", "House", "Sparkles"],
    );
    expect(categories.find((c) => c.id === "bulgarsko")?.label).toBe("Български въпроси");
    expect(categories.find((c) => c.id === "chuzhbina")?.label).toBe("Далеч от България");
  });

  it("give the four new categories four different dot colours, none like its neighbour", () => {
    const dots = categories.slice(7).map((c) => c.dot);
    expect(new Set(dots.slice(1)).size).toBe(4);
    dots.slice(1).forEach((dot, i) => expect(dot).not.toBe(dots[i]));
  });
});

describe("Избор на въпрос", () => {
  it("lists nothing until a chip is open or something is typed", () => {
    expect(visibleQuestions(questions, null, "")).toEqual([]);
    expect(visibleQuestions(questions, null, "   ")).toEqual([]);
  });

  it("lists only the four questions of the open category", () => {
    const shown = visibleQuestions(questions, "dom", "");
    expect(shown.map((q) => q.id)).toEqual(["dom-1", "dom-2", "dom-3", "dom-4"]);
  });

  it("searches every category, whichever chip is open", () => {
    const shown = visibleQuestions(questions, "dom", "ВЪПРОС 2");
    expect(shown).toHaveLength(12);
    expect(visibleQuestions(questions, "dom", "любов").map((q) => q.category)).toEqual(Array(4).fill("lyubov"));
  });
});
