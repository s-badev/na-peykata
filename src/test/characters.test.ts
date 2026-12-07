import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { activeCharacters, characters } from "@/data/characters";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "test" ? [] : sourceFiles(path);
    return /\.(ts|tsx|css)$/.test(entry.name) ? [path] : [];
  });
}

describe("the bench", () => {
  it("has twenty unique active heroes in database roster order", () => {
    const ids = activeCharacters.map((hero) => hero.id);
    expect(characters).toHaveLength(20);
    expect(new Set(ids).size).toBe(characters.length);
    expect(ids).toEqual([
      "baba-gica",
      "lelya-penka",
      "bate-zhoro",
      "bay-mitko",
      "niki",
      "profesora",
      "mimi",
      "bay-stoyan",
      "dyado-radi",
      "gospozha-vera",
      "bay-kolyo",
      "lelya-vili",
      "desi",
      "krasi",
      "sestra-tanya",
      "gosho",
      "bay-dancho",
      "dyado-lyubo",
      "chefo",
      "deni",
    ]);
  });

  it("has a WebP portrait file named after each hero's ID", () => {
    for (const hero of characters) {
      expect(hero.portrait).toBe(`/characters/${hero.id}.webp`);
      expect(statSync(join(process.cwd(), "public", hero.portrait)).isFile()).toBe(true);
    }
  });

  it("has valid canvas colours and CSS colour tokens for every hero", () => {
    const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
    const colourTokens = new Map(
      Array.from(
        css.matchAll(/--hero-([\w-]+): oklch\((\d+(?:\.\d+)?) (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)\);/g),
        ([, id, lightness, chroma, hue]) => [id, [Number(lightness), Number(chroma), Number(hue)]],
      ),
    );
    for (const hero of characters) {
      expect(hero.frameColor, hero.id).toMatch(/^#[\da-f]{6}$/i);
      const colour = colourTokens.get(hero.id) ?? [];
      expect(colour, hero.id).toHaveLength(3);
      const [lightness, chroma, hue] = colour;
      expect(lightness, hero.id).toBeLessThanOrEqual(1);
      expect(chroma, hero.id).toBeLessThanOrEqual(0.4);
      expect(hue, hero.id).toBeLessThan(360);
    }
  });

  it("says „Скоро“ nowhere in the app", () => {
    for (const file of sourceFiles(join(process.cwd(), "src"))) {
      expect(readFileSync(file, "utf8").toLocaleLowerCase("bg"), file).not.toContain("скоро");
    }
  });
});
