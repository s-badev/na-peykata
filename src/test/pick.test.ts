import { describe, expect, it } from "vitest";

import { categories } from "@/data/categories";
import { activeCharacters, characters } from "@/data/characters";
import { DUTY_HERO_POOL } from "@/data/settings";
import { pickBenchQuestion, pickDutyHero, pickHeroes, pickVariant, rollDice } from "@/lib/pick";

const questions = Array.from({ length: 12 }, (_, i) => `q${i}`);

describe("Въпрос от пейката", () => {
  const activeQuestions = categories.map(({ id }) => ({ id: `${id}-1`, category: id }));

  it("can pick a question from every category in the active list", () => {
    for (const [index, question] of activeQuestions.entries()) {
      expect(
        pickBenchQuestion(activeQuestions, null, () => (index + 0.5) / activeQuestions.length),
      ).toBe(question);
    }
  });

  it("excludes the previous question and gives all other active questions a slot", () => {
    const lastId = "kupon-1";
    const eligible = activeQuestions.filter(({ id }) => id !== lastId);
    const picked = eligible.map((_, index) =>
      pickBenchQuestion(activeQuestions, lastId, () => (index + 0.5) / eligible.length),
    );
    expect(picked).toEqual(eligible);
  });

  it("uses the entire active list when the previous id is no longer active", () => {
    expect(pickBenchQuestion(activeQuestions, "inactive-1", () => 0)).toBe(activeQuestions[0]);
    expect(pickBenchQuestion(activeQuestions, "inactive-1", () => 0.999)).toBe(
      activeQuestions.at(-1),
    );
  });

  it("handles an empty list and keeps the only active question", () => {
    const only = { id: "only-question" };
    expect(pickBenchQuestion([], null)).toBeNull();
    expect(pickBenchQuestion([only], only.id)).toBe(only);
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
