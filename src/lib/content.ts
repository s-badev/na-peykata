import { getDeviceId } from "./device";
import { pickVariant } from "./pick";
import { supabase } from "./supabase";

export interface Question {
  id: string;
  category: string;
  text: string;
  sort: number;
}

export interface Answer {
  id: number;
  questionId: string;
  heroId: string;
  variant: number;
  reply: string;
  quote: string;
}

export interface VoteTotal {
  heroId: string;
  total: number;
}

/** Active questions in their set order. */
export async function getQuestions(): Promise<Question[]> {
  const { data, error } = await supabase
    .from("questions")
    .select("id, category, text, sort")
    .eq("active", true)
    .order("sort", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

/** Every hero's answers (all variants) to one question. */
export async function getAnswers(questionId: string): Promise<Answer[]> {
  const { data, error } = await supabase
    .from("answers")
    .select("id, question_id, hero_id, variant, reply, quote")
    .eq("question_id", questionId)
    .order("hero_id", { ascending: true })
    .order("variant", { ascending: true });
  if (error) throw new Error(error.message);
  return data.map((row) => ({
    id: row.id,
    questionId: row.question_id,
    heroId: row.hero_id,
    variant: row.variant,
    reply: row.reply,
    quote: row.quote,
  }));
}

/** One hero's answer to a question; a random variant when there are several. */
export async function getAnswer(questionId: string, heroId: string): Promise<Answer | null> {
  return pickVariant(await getAnswers(questionId), heroId);
}

/** One vote per device per question; voting again replaces the earlier choice. */
export async function castVote(questionId: string, heroId: string): Promise<void> {
  const { error } = await supabase.rpc("cast_vote", {
    p_question: questionId,
    p_hero: heroId,
    p_device: getDeviceId(),
  });
  if (error) throw new Error(error.message);
}

function toTotals(rows: { hero_id: string; total: number }[] | null): VoteTotal[] {
  return (rows ?? []).map((row) => ({ heroId: row.hero_id, total: Number(row.total) }));
}

export async function getVoteTotals(questionId: string): Promise<VoteTotal[]> {
  const { data, error } = await supabase.rpc("vote_totals", { p_question: questionId });
  if (error) throw new Error(error.message);
  return toTotals(data);
}

export async function getLeaderboard(): Promise<VoteTotal[]> {
  const { data, error } = await supabase.rpc("hero_leaderboard");
  if (error) throw new Error(error.message);
  return toTotals(data).sort((a, b) => b.total - a.total);
}
