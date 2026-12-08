import { getCharacter } from "./characters";

export interface BenchSceneData {
  id: string;
  src: string;
  width: number;
  height: number;
  heroes: readonly { id: string; x: number }[];
}

export const benchScenes = [
  {
    id: "bench-1",
    src: "/scenes/bench-1.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "baba-gica", x: 12.9 },
      { id: "lelya-penka", x: 39.8 },
      { id: "bate-zhoro", x: 55.9 },
      { id: "bobi", x: 76.0 },
    ],
  },
  {
    id: "bench-2",
    src: "/scenes/bench-2.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "mito", x: 14.7 },
      { id: "bobi", x: 35.9 },
      { id: "chefo", x: 60.4 },
      { id: "bate-zhoro", x: 79.8 },
    ],
  },
  {
    id: "bench-3",
    src: "/scenes/bench-3.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "chefo", x: 13.5 },
      { id: "deni", x: 37.1 },
      { id: "desi", x: 61.6 },
      { id: "mimi", x: 83.1 },
    ],
  },
  {
    id: "bench-4",
    src: "/scenes/bench-4.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "desi", x: 14.7 },
      { id: "gospozha-vera", x: 35.9 },
      { id: "lelya-vili", x: 57.4 },
      { id: "baba-gica", x: 84.3 },
    ],
  },
  {
    id: "bench-5",
    src: "/scenes/bench-5.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "bay-dancho", x: 13.8 },
      { id: "profesora", x: 38.3 },
      { id: "lelya-penka", x: 60.4 },
      { id: "baba-gica", x: 83.1 },
    ],
  },
  {
    id: "bench-6",
    src: "/scenes/bench-6.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "desi", x: 13.8 },
      { id: "gospozha-vera", x: 37.4 },
      { id: "bay-mitko", x: 61.0 },
      { id: "baba-gica", x: 83.1 },
    ],
  },
] as const satisfies readonly BenchSceneData[];

const formatNames = new Intl.ListFormat("bg", { type: "conjunction" });

export function getBenchSceneAlt(scene: BenchSceneData): string {
  const names = scene.heroes.map(({ id }) => getCharacter(id)?.name ?? id);
  return `Герои на пейката пред блока по залез: ${formatNames.format(names)}`;
}
