import type { Question } from "./content";
import { pickBenchQuestion } from "./pick";

const LAST_BENCH_QUESTION_KEY = "kvartal_last_bench_question";

let selectedId: string | null = null;

/** Call after mount with the active questions. The module lives across client navigation. */
export function getBenchQuestionForPage(activeQuestions: readonly Question[]): Question | null {
  if (typeof window === "undefined" || activeQuestions.length === 0) return null;

  const selected = activeQuestions.find(({ id }) => id === selectedId);
  if (selected) return selected;

  let lastId = selectedId;
  if (!lastId) {
    try {
      lastId = window.localStorage.getItem(LAST_BENCH_QUESTION_KEY);
    } catch {
      // When storage is unavailable, the whole active list is eligible.
    }
  }

  const question = pickBenchQuestion(activeQuestions, lastId);
  if (!question) return null;

  selectedId = question.id;
  try {
    window.localStorage.setItem(LAST_BENCH_QUESTION_KEY, selectedId);
  } catch {
    // The in-memory choice still survives client navigation.
  }
  return question;
}
