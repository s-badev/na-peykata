import { useQuery } from "@tanstack/react-query";

import { getAnswers, getLeaderboard, getQuestions, getVoteTotals } from "@/lib/content";

const FIVE_MINUTES = 5 * 60 * 1000;

export function useQuestions() {
  return useQuery({ queryKey: ["questions"], queryFn: getQuestions, staleTime: FIVE_MINUTES });
}

export function useAnswers(questionId: string | undefined) {
  return useQuery({
    queryKey: ["answers", questionId],
    queryFn: () => getAnswers(questionId ?? ""),
    enabled: Boolean(questionId),
    staleTime: FIVE_MINUTES,
  });
}

export function useVoteTotals(questionId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["vote-totals", questionId],
    queryFn: () => getVoteTotals(questionId),
    enabled,
  });
}

export function useLeaderboard() {
  return useQuery({ queryKey: ["leaderboard"], queryFn: getLeaderboard });
}
