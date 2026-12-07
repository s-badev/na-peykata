import { getCharacter, type Character } from "@/data/characters";
import { DUTY_HERO_POOL } from "@/data/settings";

import { pickDutyHero } from "./pick";

const LAST_DUTY_HERO_KEY = "kvartal_last_duty_hero";

type DutySelection = { hero: Character; quoteRoll: number };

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

  // The same roll chooses from the ordered variants even after a route remount or refetch.
  selection = { hero, quoteRoll: Math.random() };
  try {
    window.sessionStorage.setItem(LAST_DUTY_HERO_KEY, hero.id);
  } catch {
    // The in-memory selection still survives client navigation.
  }
  return selection;
}
