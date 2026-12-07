import { describe, expect, it } from "vitest";

import { activeCharacters, characters } from "@/data/characters";
import { DUTY_HERO_POOL } from "@/data/settings";
import {
  daysSinceStart,
  pickDutyHero,
  pickHeroes,
  pickVariant,
  questionOfTheDay,
  rollDice,
} from "@/lib/pick";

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
  it("has exactly the ten requested ids and none of the excluded heroes", () => {
    expect(DUTY_HERO_POOL).toEqual([
      "baba-gica",
      "lelya-penka",
      "bay-mitko",
      "profesora",
      "bay-stoyan",
      "dyado-radi",
      "bay-kolyo",
      "dyado-lyubo",
      "bay-dancho",
      "gosho",
    ]);
    expect(new Set(DUTY_HERO_POOL).size).toBe(10);
    const excluded = [
      "bate-zhoro",
      "niki",
      "mimi",
      "gospozha-vera",
      "lelya-vili",
      "desi",
      "krasi",
      "sestra-tanya",
      "chefo",
      "deni",
    ];
    for (const id of excluded) expect(DUTY_HERO_POOL).not.toContain(id);
  });

  it("contains only active characters in the roster", () => {
    for (const id of DUTY_HERO_POOL)
      expect(activeCharacters.some((hero) => hero.id === id)).toBe(true);
  });

  it("uses the entire pool when there is no previous hero", () => {
    expect(pickDutyHero(DUTY_HERO_POOL, null, () => 0)).toBe("baba-gica");
    expect(pickDutyHero(DUTY_HERO_POOL, null, () => 0.5)).toBe("dyado-radi");
    expect(pickDutyHero(DUTY_HERO_POOL, null, () => 0.999)).toBe("gosho");
    expect(pickDutyHero(DUTY_HERO_POOL, "deni", () => 0)).toBe("baba-gica");
  });

  it("gives each remaining hero a slot and excludes the previous one", () => {
    for (const lastId of DUTY_HERO_POOL) {
      const eligible = DUTY_HERO_POOL.filter((id) => id !== lastId);
      const picked = eligible.map((_, index) =>
        pickDutyHero(DUTY_HERO_POOL, lastId, () => (index + 0.5) / eligible.length),
      );
      expect(picked).toEqual(eligible);
    }
  });

  it("handles an empty pool and permits the only hero in a one-member pool", () => {
    expect(pickDutyHero([], null)).toBeNull();
    expect(pickDutyHero(["gosho"], "gosho")).toBe("gosho");
  });
});

describe("Съвет на квартала", () => {
  it("can pick each of the twenty heroes in a council of three distinct heroes", () => {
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

  it("can land on any of the twenty heroes", () => {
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

  it("finds a matching answer for each of the twenty heroes", () => {
    const rosterAnswers = activeCharacters.map(({ id }, index) => ({ id: index + 1, heroId: id }));
    for (const answer of rosterAnswers) {
      expect(pickVariant(rosterAnswers, answer.heroId)).toBe(answer);
    }
  });

  it("returns nothing when the hero has no answer", () => {
    expect(pickVariant(answers, "bay-mitko")).toBeNull();
  });
});
