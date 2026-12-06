import { describe, expect, it } from "vitest";

import { activeCharacters, characters } from "@/data/characters";
import { daysSinceStart, pickHeroes, pickVariant, questionOfTheDay, rollDice } from "@/lib/pick";

const questions = Array.from({ length: 12 }, (_, i) => `q${i}`);

describe("Въпрос на деня", () => {
  it("is (days since 2026-01-01) % number of active questions", () => {
    expect(daysSinceStart(new Date(2026, 0, 1))).toBe(0);
    expect(questionOfTheDay(questions, new Date(2026, 0, 1))).toBe("q0");
    expect(questionOfTheDay(questions, new Date(2026, 0, 2))).toBe("q1");
    expect(questionOfTheDay(questions, new Date(2026, 0, 13))).toBe("q0");
    // 2026-12-06 is day 339; 339 % 12 = 3
    expect(daysSinceStart(new Date(2026, 11, 6))).toBe(339);
    expect(questionOfTheDay(questions, new Date(2026, 11, 6, 23, 59))).toBe("q3");
  });

  it("has no question when none are active", () => {
    expect(questionOfTheDay([], new Date(2026, 5, 1))).toBeNull();
  });
});

describe("Съвет на квартала", () => {
  it("picks three different heroes out of all twelve", () => {
    const seen = new Set<string>();
    for (let run = 0; run < 400; run++) {
      const picked = pickHeroes(characters, 3);
      expect(picked).toHaveLength(3);
      expect(new Set(picked.map((h) => h.id)).size).toBe(3);
      for (const hero of picked) seen.add(hero.id);
    }
    expect(seen.size).toBe(12);
  });
});

describe("Зарчето", () => {
  it("returns a listed question and an active hero", () => {
    for (let run = 0; run < 200; run++) {
      const roll = rollDice(questions, characters);
      expect(roll && questions.includes(roll.question)).toBe(true);
      expect(roll && activeCharacters.includes(roll.hero)).toBe(true);
    }
  });

  it("can land on any of the twelve heroes", () => {
    const heroes = characters.map((_, index) => rollDice(questions, characters, () => index / characters.length)?.hero.id);
    expect(new Set(heroes).size).toBe(12);
  });

  it("has nothing to roll without questions", () => {
    expect(rollDice([], characters)).toBeNull();
  });
});

describe("answer variants", () => {
  const answers = [
    { id: 1, heroId: "niki" },
    { id: 2, heroId: "niki" },
    { id: 3, heroId: "baba-gica" },
  ];

  it("picks at random among that hero's variants only", () => {
    expect(pickVariant(answers, "niki", () => 0)?.id).toBe(1);
    expect(pickVariant(answers, "niki", () => 0.99)?.id).toBe(2);
    expect(pickVariant(answers, "baba-gica", () => 0.99)?.id).toBe(3);
  });

  it("returns nothing when the hero has no answer", () => {
    expect(pickVariant(answers, "bay-mitko")).toBeNull();
  });
});
