import { readdirSync, readFileSync } from "node:fs";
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
  it("has all eighteen heroes, none inactive", () => {
    expect(characters).toHaveLength(18);
    expect(activeCharacters.map((hero) => hero.id)).toEqual([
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
    ]);
  });

  it("has a colour token for every hero", () => {
    const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
    for (const hero of characters) expect(css).toContain(`--hero-${hero.id}:`);
  });

  it("says „Скоро“ nowhere in the app", () => {
    for (const file of sourceFiles(join(process.cwd(), "src"))) {
      expect(readFileSync(file, "utf8").toLocaleLowerCase("bg"), file).not.toContain("скоро");
    }
  });
});
