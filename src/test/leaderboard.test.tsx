import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Leaderboard } from "@/components/Leaderboard";
import type { VoteTotal } from "@/lib/content";

function renderLeaderboard(rows: VoteTotal[]) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(["leaderboard"], rows);
  render(
    <QueryClientProvider client={queryClient}>
      <Leaderboard />
    </QueryClientProvider>,
  );
}

describe("Класация", () => {
  it("renders no section when there are no votes", () => {
    renderLeaderboard([]);
    expect(screen.queryByRole("region", { name: "Класация" })).not.toBeInTheDocument();
    expect(screen.queryByText("Още никой не е гласувал. Бъди първият.")).not.toBeInTheDocument();
  });

  it("renders no section at 19 votes across heroes", () => {
    renderLeaderboard([
      { heroId: "desi", total: 10 },
      { heroId: "krasi", total: 9 },
    ]);
    expect(screen.queryByRole("heading", { name: "Класация" })).not.toBeInTheDocument();
    expect(screen.queryByText("Кой събира най-много гласове в квартала.")).not.toBeInTheDocument();
  });

  it.each([20, 21])("renders the rankings at %i votes across heroes", (total) => {
    renderLeaderboard([
      { heroId: "desi", total: 12 },
      { heroId: "krasi", total: total - 12 },
    ]);
    const leaderboard = screen.getByRole("region", { name: "Класация" });
    expect(within(leaderboard).getAllByRole("listitem")).toHaveLength(2);
    expect(within(leaderboard).getByText("Деси")).toBeInTheDocument();
    expect(within(leaderboard).getByText("Краси")).toBeInTheDocument();
  });
});
