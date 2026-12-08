import { getCharacter, type Character } from "@/data/characters";
import { DUTY_THOUGHTS } from "@/data/duty-thoughts";
import { DUTY_HERO_POOL } from "@/data/settings";

import { pickDutyHero, pickDutyThought } from "./pick";

const LAST_DUTY_HERO_KEY = "kvartal_last_duty_hero";
const THOUGHT_KEY_PREFIX = "kvartal_last_duty_thought:";
const thoughtsByHero: Partial<Record<string, readonly string[]>> = DUTY_THOUGHTS;

type DutySelection = { hero: Character; thought: string | null; quoteRoll: number };

let selection: DutySelection | null = null;

/** Call after mount. Client navigation keeps this module alive, while a reload resets it. */
export function getDutyHeroForPage(): DutySelection | null {
  if (typeof window === "undefined") return null;
  if (selection) return selection;

  let lastId: string | null = null;
  try {
    lastId = window.sessionStorage.getItem(LAST_DUTY_HERO_KEY);
  } catch {
    // With storage blocked, every hero is eligible.
  }

  const id = pickDutyHero(DUTY_HERO_POOL, lastId);
  const hero = id ? getCharacter(id) : undefined;
  if (!hero) return null;

  const quoteRoll = Math.random();
  selection = { hero, thought: chooseThought(hero.id, quoteRoll), quoteRoll };
  try {
    window.sessionStorage.setItem(LAST_DUTY_HERO_KEY, hero.id);
  } catch {
    // The in-memory selection still survives client navigation.
  }
  return selection;
}

function chooseThought(heroId: string, roll: number): string | null {
  const thoughts = thoughtsByHero[heroId];
  if (!thoughts?.length) return null;

  const key = THOUGHT_KEY_PREFIX + heroId;
  let lastIndex: number | null = null;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== null) lastIndex = Number(stored);
  } catch {
    // When storage is unavailable, every thought is eligible.
  }

  const index = pickDutyThought(thoughts, lastIndex, () => roll);
  if (index === null) return null;
  try {
    window.localStorage.setItem(key, String(index));
  } catch {
    // The in-memory choice still survives client navigation.
  }
  return thoughts[index] ?? null;
}
