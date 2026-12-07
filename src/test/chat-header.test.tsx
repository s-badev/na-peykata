import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChatHeader } from "@/components/chat";
import { characters } from "@/data/characters";

const hero = characters.find(({ id }) => id === "deni")!;

describe("ChatHeader", () => {
  it.each([false, true])("keeps the portrait top-aligned with a bottom scrim (compact: %s)", (compact) => {
    render(<ChatHeader hero={hero} compact={compact} />);

    const banner = screen.getByRole("banner");
    const portrait = screen.getByRole("img", { name: hero.alt });
    const scrim = banner.querySelector(".scrim-plum");

    expect(banner).toHaveClass("aspect-[10/9]");
    expect(portrait).toHaveClass("object-cover", "object-[var(--focus-x)_0%]");
    expect(portrait).toHaveStyle({ "--focus-x": `${hero.focusX}%` });
    expect(scrim).toHaveClass("bottom-0", "h-1/4");
    if (compact) {
      expect(portrait).not.toHaveClass("lg:object-contain");
    } else {
      expect(banner).toHaveClass("lg:h-[min(420px,52vh)]");
      expect(portrait).toHaveClass("lg:object-contain", "lg:object-center");
      expect(banner.querySelector(".blur-xl")).toHaveStyle({ backgroundImage: `url("${hero.portrait}")` });
    }
    expect(screen.getByRole("heading", { name: hero.name, level: compact ? 2 : 1 })).toBeVisible();
    expect(screen.getByText(hero.role)).toBeVisible();
  });
});
