import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { benchScenes, getBenchSceneAlt } from "@/data/bench-scenes";
import { activeCharacters, getCharacter } from "@/data/characters";
import { pickBenchScene } from "@/lib/pick";

function webpDimensions(bytes: Buffer): [number, number] {
  expect(bytes.toString("ascii", 0, 4)).toBe("RIFF");
  expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
  const chunk = bytes.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  }
  if (chunk === "VP8L") {
    const dimensions = bytes.readUInt32LE(21);
    return [(dimensions & 0x3fff) + 1, ((dimensions >>> 14) & 0x3fff) + 1];
  }
  expect(chunk).toBe("VP8 ");
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

describe("Welcome bench scenes", () => {
  it("has ten distinct 1600×900 WebP illustrations", () => {
    const expectedIds = Array.from({ length: 10 }, (_, index) => `bench-${index + 1}`);
    expect(benchScenes.map(({ id }) => id)).toEqual(expectedIds);
    for (const scene of benchScenes) {
      expect(scene.src).toBe(`/scenes/${scene.id}.webp`);
      expect([scene.width, scene.height]).toEqual([1600, 900]);
      const bytes = readFileSync(join(process.cwd(), "public", scene.src));
      expect(webpDimensions(bytes)).toEqual([scene.width, scene.height]);
    }
  });

  it("positions four distinct active heroes in order and gives each cast member two lines", () => {
    const retiredIds: readonly string[] = ["niki", "krasi", "sestra-tanya"];
    const castIds = new Set<string>();
    for (const { heroes } of benchScenes) {
      expect(heroes).toHaveLength(4);
      expect(new Set(heroes.map(({ id }) => id)).size).toBe(4);
      for (const [index, { id, x }] of heroes.entries()) {
        expect(retiredIds).not.toContain(id);
        const hero = getCharacter(id);
        expect(hero?.active).toBe(true);
        expect(hero?.bench?.lines).toHaveLength(2);
        expect(hero?.bench?.lines.every((line) => line.trim().length > 0)).toBe(true);
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(100);
        const previous = heroes[index - 1];
        if (previous) expect(x - previous.x).toBeGreaterThanOrEqual(8);
        castIds.add(id);
      }
    }
    expect(new Set(activeCharacters.filter((hero) => hero.bench).map(({ id }) => id))).toEqual(castIds);
  });

  it("describes the cast in left-to-right order", () => {
    expect(getBenchSceneAlt(benchScenes[0])).toBe(
      "Герои на пейката пред блока по залез: Баба Гица, Леля Пенка, Бате Жоро и Боби",
    );
  });

  it("skips the preceding scene across 200 consecutive random draws", () => {
    let last = 0;
    for (let i = 0; i < 200; i++) {
      const next = pickBenchScene(benchScenes.length, last);
      expect(next).not.toBe(last);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(benchScenes.length);
      last = next!;
    }
  });

  it("gives every eligible index a slot and handles empty or single-scene lists", () => {
    const count = benchScenes.length;
    const eligible = [0, 1, 3, 4, 5, 6, 7, 8, 9];
    expect(eligible.map((_, i) => pickBenchScene(count, 2, () => (i + 0.5) / eligible.length)))
      .toEqual(eligible);
    expect(pickBenchScene(count, count, () => 0.999)).toBe(9);
    expect(pickBenchScene(1, 0)).toBe(0);
    expect(pickBenchScene(0, null)).toBeNull();
  });
});

describe("Bench scene for the life of a page", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps the selection across mounts and reads both original and new scene indices", async () => {
    localStorage.setItem("kvartal_last_bench_scene", "5");
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999);
    const { getBenchSceneForPage } = await import("@/lib/bench-scene");
    const scene = getBenchSceneForPage();
    expect(scene?.id).toBe("bench-10");
    expect(getBenchSceneForPage()).toBe(scene);
    expect(random).toHaveBeenCalledTimes(1);

    vi.resetModules();
    const reloaded = await import("@/lib/bench-scene");
    expect(reloaded.getBenchSceneForPage()?.id).toBe("bench-9");
  });

  it("draws once and keeps the scene without access to local storage", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const { getBenchSceneForPage } = await import("@/lib/bench-scene");
    expect(getBenchSceneForPage()?.id).toBe("bench-1");
    expect(getBenchSceneForPage()?.id).toBe("bench-1");
    expect(random).toHaveBeenCalledTimes(1);
  });

  it("does not choose a fallback illustration on the server", async () => {
    vi.stubGlobal("window", undefined);
    const random = vi.spyOn(Math, "random");
    const { getBenchSceneForPage } = await import("@/lib/bench-scene");
    expect(getBenchSceneForPage()).toBeNull();
    expect(random).not.toHaveBeenCalled();
  });
});
