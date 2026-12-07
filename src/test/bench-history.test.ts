import { createMemoryHistory } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { benchBackDistance, trackBenchHistory } from "@/lib/bench-history";

describe("returning to the bench", () => {
  it("finds the same Home entry through question and answer navigation", () => {
    const history = createMemoryHistory({ initialEntries: ["/", "/home"] });
    trackBenchHistory(history);
    history.push("/chat/deni");
    history.push("/chat/deni?q=question");

    expect(benchBackDistance(history.location)).toBe(2);
    history.go(-2);
    expect(history.location.pathname).toBe("/home");

    history.forward();
    expect(benchBackDistance(history.location)).toBe(1);
  });

  it("uses normal navigation for a direct chat visit or a replaced Home", () => {
    const history = createMemoryHistory({ initialEntries: ["/chat/deni"] });
    trackBenchHistory(history);
    expect(benchBackDistance(history.location)).toBe(0);

    history.push("/home");
    history.replace("/chat/chefo");
    expect(benchBackDistance(history.location)).toBe(0);
  });

  it("does not use Home from the forward history after branching", () => {
    const history = createMemoryHistory({ initialEntries: ["/"] });
    trackBenchHistory(history);
    history.push("/home");
    history.push("/chat/deni");
    history.go(-2);

    history.push("/chat/chefo");
    expect(benchBackDistance(history.location)).toBe(0);
  });
});
