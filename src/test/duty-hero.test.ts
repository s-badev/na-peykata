import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DUTY_THOUGHTS } from "@/data/duty-thoughts";
import { DUTY_HERO_POOL } from "@/data/settings";
import { pickDutyThought, pickVariant } from "@/lib/pick";

describe("Duty thoughts", () => {
  it("provides three unique, complete thoughts for each duty hero", () => {
    expect(Object.keys(DUTY_THOUGHTS).sort()).toEqual([...DUTY_HERO_POOL].sort());
    for (const heroId of DUTY_HERO_POOL) expect(DUTY_THOUGHTS[heroId]).toHaveLength(3);
    const allThoughts = Object.values(DUTY_THOUGHTS).flat();
    expect(allThoughts).toHaveLength(60);
    expect(new Set(allThoughts).size).toBe(60);
    for (const thought of allThoughts) {
      expect(thought.length).toBeGreaterThanOrEqual(100);
      expect(thought.length).toBeLessThanOrEqual(180);
      expect(thought).toMatch(/^„.+“$/u);
    }
  });

  it("gives each remaining thought a slot and excludes the last index", () => {
    const thoughts = DUTY_THOUGHTS["baba-gica"];
    for (const last of [0, 1, 2]) {
      const eligible = [0, 1, 2].filter((index) => index !== last);
      expect([0, 0.999].map((roll) => pickDutyThought(thoughts, last, () => roll))).toEqual(
        eligible,
      );
    }
    expect(pickDutyThought(thoughts, null, () => 0.5)).toBe(1);
    expect(pickDutyThought([], null)).toBeNull();
  });
});

describe("Duty hero for the life of a page", () => {
  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("reuses the hero and quote roll across mounts and skips that hero after a reload", async () => {
    const random = vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValueOnce(0.9);
    const { getDutyHeroForPage } = await import("@/lib/duty-hero");
    const first = getDutyHeroForPage();
    expect(first?.hero.id).toBe("baba-gica");
    if (!first) throw new Error("Missing duty hero");

    const variants = [
      { heroId: first.hero.id, quote: "First quote" },
      { heroId: first.hero.id, quote: "Second quote" },
    ];
    expect(getDutyHeroForPage()).toBe(first);
    expect(pickVariant([...variants], first.hero.id, () => first.quoteRoll)?.quote).toBe(
      "Second quote",
    );
    expect(random).toHaveBeenCalledTimes(2);

    vi.resetModules();
    random.mockReturnValue(0);
    const freshPage = await import("@/lib/duty-hero");
    expect(freshPage.getDutyHeroForPage()?.hero.id).toBe("lelya-penka");
  });

  it("falls back to the entire pool if accessing session storage throws", async () => {
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    const { getDutyHeroForPage } = await import("@/lib/duty-hero");
    const first = getDutyHeroForPage();
    expect(first?.hero.id).toBe("deni");
    expect(getDutyHeroForPage()).toBe(first);
  });

  it("keeps the thought across mounts and skips it when the same hero returns on a fresh page", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const firstPage = await import("@/lib/duty-hero");
    expect(firstPage.getDutyHeroForPage()?.thought).toBe(DUTY_THOUGHTS["baba-gica"][0]);
    expect(firstPage.getDutyHeroForPage()?.thought).toBe(DUTY_THOUGHTS["baba-gica"][0]);

    vi.resetModules();
    sessionStorage.setItem("kvartal_last_duty_hero", "gosho");
    const freshPage = await import("@/lib/duty-hero");
    expect(freshPage.getDutyHeroForPage()?.thought).toBe(DUTY_THOUGHTS["baba-gica"][1]);
  });

  it("chooses a thought if local storage is unavailable", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { getDutyHeroForPage } = await import("@/lib/duty-hero");
    expect(getDutyHeroForPage()?.thought).toBe(DUTY_THOUGHTS["baba-gica"][0]);
  });

  it("does not draw a hero on the server", async () => {
    vi.stubGlobal("window", undefined);
    const { getDutyHeroForPage } = await import("@/lib/duty-hero");
    const random = vi.spyOn(Math, "random");
    expect(getDutyHeroForPage()).toBeNull();
    expect(random).not.toHaveBeenCalled();
  });
});
