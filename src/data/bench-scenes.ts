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
  {
    id: "bench-7",
    src: "/scenes/bench-7.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "bay-mitko", x: 15.8 },
      { id: "mito", x: 34.8 },
      { id: "gosho", x: 56.6 },
      { id: "bay-stoyan", x: 80.5 },
    ],
  },
  {
    id: "bench-8",
    src: "/scenes/bench-8.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "dyado-lyubo", x: 13.8 },
      { id: "bay-kolyo", x: 35.0 },
      { id: "lelya-penka", x: 60.8 },
      { id: "baba-gica", x: 83.0 },
    ],
  },
  {
    id: "bench-9",
    src: "/scenes/bench-9.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "gosho", x: 13.6 },
      { id: "dyado-lyubo", x: 35.4 },
      { id: "lelya-penka", x: 62.0 },
      { id: "baba-gica", x: 83.5 },
    ],
  },
  {
    id: "bench-10",
    src: "/scenes/bench-10.webp",
    width: 1600,
    height: 900,
    heroes: [
      { id: "bobi", x: 16.2 },
      { id: "mimi", x: 37.5 },
      { id: "gospozha-vera", x: 59.0 },
      { id: "deni", x: 81.3 },
    ],
  },
] as const satisfies readonly BenchSceneData[];

const formatNames = new Intl.ListFormat("bg", { type: "conjunction" });

export function getBenchSceneAlt(scene: BenchSceneData): string {
  const names = scene.heroes.map(({ id }) => getCharacter(id)?.name ?? id);
  return `Герои на пейката пред блока по залез: ${formatNames.format(names)}`;
}
