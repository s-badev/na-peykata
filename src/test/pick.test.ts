import { describe, expect, it } from "vitest";

import { activeCharacters, characters } from "@/data/characters";
import { daysSinceStart, dutyHeroOfTheDay, pickHeroes, pickVariant, questionOfTheDay, rollDice } from "@/lib/pick";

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

describe("Дежурният на пейката", () => {
  it("keeps the same hero throughout the local calendar day", () => {
    const morning = dutyHeroOfTheDay(activeCharacters, new Date(2026, 11, 31, 0, 1));
    const evening = dutyHeroOfTheDay(activeCharacters, new Date(2026, 11, 31, 23, 59));
    expect(morning).not.toBeNull();
    expect(evening).toBe(morning);
  });

  it("cycles through the active roster, including across New Year", () => {
    const roster = [...activeCharacters, { ...activeCharacters[0], id: "next-hero" }];
    const rotation = Array.from({ length: roster.length }, (_, index) =>
      dutyHeroOfTheDay(roster, new Date(2026, 11, 25 + index)),
    );
    expect(new Set(rotation)).toEqual(new Set(roster));
    expect(dutyHeroOfTheDay(roster, new Date(2026, 11, 25 + roster.length))).toBe(rotation[0]);
    expect(dutyHeroOfTheDay([], new Date(2026, 11, 25))).toBeNull();
  });
});

describe("Съвет на квартала", () => {
  it("can pick each of the eighteen heroes in a council of three distinct heroes", () => {
    for (const [index, hero] of activeCharacters.entries()) {
      const picked = pickHeroes(characters, 3, () => (index + 0.5) / activeCharacters.length);
      expect(picked).toHaveLength(3);
      expect(new Set(picked.map((h) => h.id)).size).toBe(3);
      expect(picked[0]).toBe(hero);
    }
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

  it("can land on any of the eighteen heroes", () => {
    for (const [index, hero] of activeCharacters.entries()) {
      const roll = rollDice(questions, characters, () => (index + 0.5) / activeCharacters.length);
      expect(roll?.hero).toBe(hero);
    }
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

  it("finds a matching answer for each of the eighteen heroes", () => {
    const rosterAnswers = activeCharacters.map(({ id }, index) => ({ id: index + 1, heroId: id }));
    for (const answer of rosterAnswers) {
      expect(pickVariant(rosterAnswers, answer.heroId)).toBe(answer);
    }
  });

  it("returns nothing when the hero has no answer", () => {
    expect(pickVariant(answers, "bay-mitko")).toBeNull();
  });
});
