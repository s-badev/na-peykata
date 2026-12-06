export interface Character {
  /** Matches answers.hero_id in the database for the active heroes. */
  id: string;
  name: string;
  role: string;
  age: number;
  /** Hex copy of the --hero-<id> token, used only where CSS tokens cannot reach (the share image canvas). */
  frameColor: string;
  /** Text colour that stays readable on the frame colour. */
  onFrame: "light" | "dark";
  /** Path under /characters/ once the portrait is supplied; null shows the initial tile. */
  portrait: string | null;
  initial: string;
  phrase: string;
  active: boolean;
}

export const characters: Character[] = [
  {
    id: "baba-gica",
    name: "Баба Гица",
    role: "Бабата пред блока",
    age: 79,
    frameColor: "#8E2040",
    onFrame: "light",
    portrait: null,
    initial: "Г",
    phrase: "Ела седни, чедо.",
    active: true,
  },
  {
    id: "lelya-penka",
    name: "Леля Пенка",
    role: "Съседката, която знае всичко",
    age: 56,
    frameColor: "#C2457A",
    onFrame: "light",
    portrait: null,
    initial: "П",
    phrase: "Ох, мило, чух, че…",
    active: true,
  },
  {
    id: "bate-zhoro",
    name: "Бате Жоро",
    role: "Батката от фитнеса",
    age: 38,
    frameColor: "#1F6B4F",
    onFrame: "light",
    portrait: null,
    initial: "Ж",
    phrase: "Слушай сега, брато.",
    active: true,
  },
  {
    id: "bay-mitko",
    name: "Бай Митко",
    role: "Таксиджията",
    age: 61,
    frameColor: "#D9A441",
    onFrame: "dark",
    portrait: null,
    initial: "М",
    phrase: "Знаеш ли кого возих вчера?",
    active: true,
  },
  {
    id: "niki",
    name: "Ники",
    role: "Приятелят",
    age: 30,
    frameColor: "#24406B",
    onFrame: "light",
    portrait: null,
    initial: "Н",
    phrase: "Айде бе, кажи какво стана.",
    active: true,
  },
  {
    id: "profesora",
    name: "Професора",
    role: "Философът от кръчмата",
    age: 68,
    frameColor: "#6B4FBB",
    onFrame: "light",
    portrait: null,
    initial: "П",
    phrase: "Приятелю, въпросът е друг.",
    active: false,
  },
  {
    id: "mimi",
    name: "Мими",
    role: "Инфлуенсърката",
    age: 26,
    frameColor: "#D96C9A",
    onFrame: "dark",
    portrait: null,
    initial: "М",
    phrase: "Сега без филтър.",
    active: false,
  },
  {
    id: "bay-stoyan",
    name: "Бай Стоян",
    role: "Комшията-майстор",
    age: 66,
    frameColor: "#0E7C86",
    onFrame: "light",
    portrait: null,
    initial: "С",
    phrase: "Дай ми пет минути.",
    active: false,
  },
];

export const activeCharacters = characters.filter((c) => c.active);

export function getCharacter(id: string): Character | undefined {
  return characters.find((c) => c.id === id);
}
