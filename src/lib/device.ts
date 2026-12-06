// Browser-only: call from effects, event handlers or code that runs after hydration.
const DEVICE_KEY = "kvartal_device";
const VOTES_KEY = "kvartal_votes";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let memoryId: string | null = null;
let memoryVotes: Record<string, string> = {};

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === "x" ? r : (r % 4) + 8).toString(16);
  });
}

/** Stable id for this device; kept in memory when storage is unavailable. */
export function getDeviceId(): string {
  try {
    const stored = localStorage.getItem(DEVICE_KEY);
    if (stored && UUID.test(stored)) return stored;
  } catch {
    // storage blocked: fall through to the in-memory id
  }
  memoryId ??= newId();
  try {
    localStorage.setItem(DEVICE_KEY, memoryId);
  } catch {
    // keep the in-memory id
  }
  return memoryId;
}

function readVotes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(VOTES_KEY);
    if (!raw) return memoryVotes;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const votes: Record<string, string> = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === "string") votes[key] = value;
      }
      return votes;
    }
  } catch {
    // fall through
  }
  return memoryVotes;
}

/** The hero this device last chose for a question, so the button stays marked. */
export function getLocalVote(questionId: string): string | null {
  return readVotes()[questionId] ?? null;
}

export function saveLocalVote(questionId: string, heroId: string): void {
  memoryVotes = { ...readVotes(), [questionId]: heroId };
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(memoryVotes));
  } catch {
    // kept in memory only
  }
}
