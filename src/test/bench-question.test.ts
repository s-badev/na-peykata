import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const first = {
  id: "family-1",
  text: "Още живея при родителите си",
  category: "semeystvo",
  sort: 1,
};
const second = { id: "party-1", text: "Какво да правя в петък вечер?", category: "kupon", sort: 2 };
const activeQuestions = [first, second];

describe("Bench question for the life of a page", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps the choice across mounts and skips it in a fresh page", async () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const { getBenchQuestionForPage } = await import("@/lib/bench-question");

    expect(getBenchQuestionForPage(activeQuestions)).toBe(first);
    expect(getBenchQuestionForPage([...activeQuestions].reverse())).toBe(first);
    expect(random).toHaveBeenCalledTimes(1);

    vi.resetModules();
    const freshPage = await import("@/lib/bench-question");
    expect(freshPage.getBenchQuestionForPage(activeQuestions)).toBe(second);
  });

  it("updates the choice only if it is removed from the active list", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { getBenchQuestionForPage } = await import("@/lib/bench-question");

    expect(getBenchQuestionForPage(activeQuestions)).toBe(first);
    expect(getBenchQuestionForPage([second])).toBe(second);
  });

  it("works if accessing local storage throws", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { getBenchQuestionForPage } = await import("@/lib/bench-question");

    expect(getBenchQuestionForPage(activeQuestions)).toBe(first);
    expect(getBenchQuestionForPage([...activeQuestions].reverse())).toBe(first);
  });

  it("does not draw a bench question on the server", async () => {
    vi.stubGlobal("window", undefined);
    const { getBenchQuestionForPage } = await import("@/lib/bench-question");
    const random = vi.spyOn(Math, "random");

    expect(getBenchQuestionForPage(activeQuestions)).toBeNull();
    expect(random).not.toHaveBeenCalled();
  });
});
