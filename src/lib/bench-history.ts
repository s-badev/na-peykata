import type { HistoryLocation, RouterHistory } from "@tanstack/react-router";

const STORAGE_PREFIX = "peykata:home-entry:";
const homeByEntry = new Map<string, number>();

function entryKey({ state }: HistoryLocation) {
  return state.__TSR_key ?? state.key;
}

function homeIndexOf(location: HistoryLocation): number | undefined {
  if (location.pathname === "/home") return location.state.__TSR_index;
  const key = entryKey(location);
  if (!key) return;
  const inMemory = homeByEntry.get(key);
  if (inMemory !== undefined) return inMemory;
  try {
    const stored = sessionStorage.getItem(STORAGE_PREFIX + key);
    if (stored !== null && /^\d+$/.test(stored)) return Number(stored);
  } catch {
    // Nothing was saved for this entry, or storage is unavailable.
  }
  return undefined;
}

/** Record each entry's earlier Home so Back, Forward and reload can use the same return point. */
export function trackBenchHistory(history: RouterHistory) {
  let homeIndex = homeIndexOf(history.location);

  history.subscribe(({ action, location }) => {
    if (location.pathname === "/home" || (action.type !== "PUSH" && action.type !== "REPLACE")) {
      homeIndex = homeIndexOf(location);
      return;
    }

    if (homeIndex === undefined || homeIndex >= location.state.__TSR_index) {
      homeIndex = undefined;
      return;
    }

    const key = entryKey(location);
    if (!key) return;
    homeByEntry.set(key, homeIndex);
    try {
      sessionStorage.setItem(STORAGE_PREFIX + key, String(homeIndex));
    } catch {
      // The in-memory entry still supports same-page navigation.
    }
  });
}

export function benchBackDistance(location: HistoryLocation) {
  const homeIndex = homeIndexOf(location);
  return homeIndex === undefined ? 0 : Math.max(0, location.state.__TSR_index - homeIndex);
}
