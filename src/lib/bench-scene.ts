import { benchScenes, type BenchSceneData } from "@/data/bench-scenes";

import { pickBenchScene } from "./pick";

const LAST_SCENE_KEY = "kvartal_last_bench_scene";
let selectedScene: BenchSceneData | null = null;

/** Call after mount. Client navigation keeps the selection until the next full page load. */
export function getBenchSceneForPage(): BenchSceneData | null {
  if (typeof window === "undefined") return null;
  if (selectedScene) return selectedScene;

  let lastIndex: number | null = null;
  try {
    const stored = window.localStorage.getItem(LAST_SCENE_KEY);
    if (stored) lastIndex = Number(stored);
  } catch {
    // When storage is unavailable, all scenes are eligible.
  }

  const index = pickBenchScene(benchScenes.length, lastIndex);
  const scene = index === null ? undefined : benchScenes[index];
  if (!scene) return null;
  selectedScene = scene;

  try {
    window.localStorage.setItem(LAST_SCENE_KEY, String(index));
  } catch {
    // The in-memory choice still survives client navigation.
  }
  return scene;
}
