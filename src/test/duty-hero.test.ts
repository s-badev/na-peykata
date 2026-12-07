import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pickVariant } from "@/lib/pick";

describe("Duty hero for the life of a page", () => {
  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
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
    expect(first?.hero.id).toBe("gosho");
    expect(getDutyHeroForPage()).toBe(first);
  });

  it("does not draw a hero on the server", async () => {
    vi.stubGlobal("window", undefined);
    const { getDutyHeroForPage } = await import("@/lib/duty-hero");
    const random = vi.spyOn(Math, "random");
    expect(getDutyHeroForPage()).toBeNull();
    expect(random).not.toHaveBeenCalled();
  });
});
