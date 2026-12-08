import { describe, expect, it } from "vitest";

import { carriedQuestion, heroChatSearch, validateChatSearch } from "@/lib/search";

const questions = [
  { id: "rabota-smyana-na-rabotata", text: "Да сменя ли работата?" },
  { id: "pari-zaem", text: "Да дам ли заем?" },
];

describe("hero chat links", () => {
  it("opens a hero's chat without a question by default", () => {
    expect(heroChatSearch()).toEqual({});
    expect(heroChatSearch(undefined)).toEqual({});
  });

  it("carries a question only when the visitor explicitly brought one along", () => {
    const carried = carriedQuestion("pari-zaem", questions);
    expect(carried?.text).toBe("Да дам ли заем?");
    expect(heroChatSearch(carried)).toEqual({ q: "pari-zaem" });
  });

  it("drops a question that is unknown or not loaded yet", () => {
    expect(heroChatSearch(carriedQuestion("anything", questions))).toEqual({});
    expect(heroChatSearch(carriedQuestion("pari-zaem", undefined))).toEqual({});
    expect(heroChatSearch(carriedQuestion(undefined, questions))).toEqual({});
  });

  it("carries an explicit answer variant only with a question", () => {
    expect(heroChatSearch({ id: "pari-zaem" }, 42)).toEqual({ q: "pari-zaem", a: 42 });
    expect(validateChatSearch({ q: "pari-zaem", a: "42" })).toEqual({ q: "pari-zaem", a: 42 });
    expect(validateChatSearch({ q: "pari-zaem", a: "-42" })).toEqual({ q: "pari-zaem" });
    expect(validateChatSearch({ a: 42 })).toEqual({});
  });
});
