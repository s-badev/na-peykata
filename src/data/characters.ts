export interface Character {
  /** Matches answers.hero_id in the database. */
  id: string;
  name: string;
  role: string;
  age: number;
  /** Hex copy of the --hero-<id> token, used only where CSS tokens cannot reach (the share image canvas). */
  frameColor: string;
  /** Square portrait under /characters/. */
  portrait: string;
  alt: string;
  phrase: string;
  /** Mini speech bubble on the hero card: a short funny caption. */
  caption: string;
  active: boolean;
  /** Horizontal centre of the face in the portrait (percent), for cards narrower than the square; 50 when absent. */
  focusX?: number;
  /** Where the hero's head is in the bench scene (percent from the left) and what they call out there; absent for heroes who are not in that picture. */
  bench?: { x: number; lines: string[] };
}

export const PORTRAIT_SIZE = 900;

export const BENCH_SCENE = {
  src: "/characters/peykata-scene.webp",
  width: 1600,
  height: 900,
  alt: "Петимата герои на пейката пред блока по залез: Баба Гица, Леля Пенка, Бате Жоро, Бай Митко и Ники",
};

export const characters: Character[] = [
  {
    id: "baba-gica",
    name: "Баба Гица",
    role: "Бабата пред блока",
    age: 79,
    frameColor: "#8E2040",
    portrait: "/characters/baba-gica.webp",
    alt: "Баба Гица, бабата пред блока, с шарена забрадка и торбичка семки",
    phrase: "Ела седни, чедо.",
    caption: "Знае всичко от петия етаж.",
    active: true,
    bench: { x: 12, lines: ["Ела седни, чедо.", "Семки има."] },
  },
  {
    id: "lelya-penka",
    name: "Леля Пенка",
    role: "Съседката, която знае всичко",
    age: 56,
    frameColor: "#C2457A",
    portrait: "/characters/lelya-penka.webp",
    alt: "Леля Пенка, съседката, която знае всичко, шепне зад длан с телефон в ръка",
    phrase: "Ох, мило, чух, че…",
    caption: "Новините идват при нея първо.",
    active: true,
    bench: { x: 39, lines: ["Ох, мило, чух, че…", "Ама не си го чул от мен."] },
  },
  {
    id: "bate-zhoro",
    name: "Бате Жоро",
    role: "Батката от фитнеса",
    age: 38,
    frameColor: "#1F6B4F",
    portrait: "/characters/bate-zhoro.webp",
    alt: "Бате Жоро, батката от фитнеса, със скръстени ръце и кърпа на врата",
    phrase: "Слушай сега, брато.",
    caption: "Лекува с клякания.",
    focusX: 42,
    active: true,
    bench: { x: 54, lines: ["Слушай сега, брато.", "Двайсет клякания, и после ми говориш."] },
  },
  {
    id: "bay-mitko",
    name: "Бай Митко",
    role: "Таксиджията",
    age: 61,
    frameColor: "#D9A441",
    portrait: "/characters/bay-mitko.webp",
    alt: "Бай Митко, таксиджията, с каскет и мустак зад волана на таксито",
    phrase: "Знаеш ли кого возих вчера?",
    caption: "Три милиона курса, всеки с история.",
    focusX: 30,
    active: true,
    bench: { x: 72, lines: ["Знаеш ли кого возих вчера?", "Съсипаха я тая държава."] },
  },
  {
    id: "niki",
    name: "Ники",
    role: "Приятелят",
    age: 30,
    frameColor: "#24406B",
    portrait: "/characters/niki.webp",
    alt: "Ники, приятелят, със слушалки на врата и чаша кафе",
    phrase: "Айде бе, кажи какво стана.",
    caption: "Винаги има време за една бира.",
    active: true,
    bench: { x: 88, lines: ["Айде бе, брат.", "Излизаме на по бира."] },
  },
  {
    id: "profesora",
    name: "Професора",
    role: "Философът от кръчмата",
    age: 68,
    frameColor: "#6B4FBB",
    portrait: "/characters/profesora.webp",
    alt: "Професора, философът от кръчмата, с вдигнат пръст и книга в ръка",
    phrase: "Хм. Въпросът е друг.",
    caption: "Решава проблемите на света до третата маса.",
    active: true,
  },
  {
    id: "mimi",
    name: "Мими",
    role: "Инфлуенсърката",
    age: 26,
    frameColor: "#D96C9A",
    portrait: "/characters/mimi.webp",
    alt: "Мими, инфлуенсърката, с розово яке, телефон и ледено кафе",
    phrase: "Сега без филтър.",
    caption: "Има съвет за всичко. И филтър.",
    active: true,
  },
  {
    id: "bay-stoyan",
    name: "Бай Стоян",
    role: "Комшията-майстор",
    age: 66,
    frameColor: "#0E7C86",
    portrait: "/characters/bay-stoyan.webp",
    alt: "Бай Стоян, комшията-майстор, с гаечен ключ и работен гащеризон",
    phrase: "Дай ми пет минути.",
    caption: "Оправя всичко с една отвертка.",
    active: true,
  },
  {
    id: "dyado-radi",
    name: "Дядо Ради",
    role: "Дядото с ракията",
    age: 72,
    frameColor: "#B4532A",
    portrait: "/characters/dyado-radi.webp",
    alt: "Дядо Ради, дядото с ракията, с каскет и шарена жилетка под асмата, с чашка в ръка и кученце до него",
    phrase: "Седни, чедо, налей си.",
    caption: "Лекува с асма и ракия.",
    active: true,
  },
  {
    id: "gospozha-vera",
    name: "Госпожа Вера",
    role: "Елегантната съседка",
    age: 52,
    frameColor: "#5E7B32",
    portrait: "/characters/gospozha-vera.webp",
    alt: "Госпожа Вера, елегантната съседка, в зелено палто и шал, с хартиена торба с багета и домати пред блока",
    phrase: "Мило, нека е с вкус.",
    caption: "Всичко е въпрос на стил.",
    focusX: 40,
    active: true,
  },
  {
    id: "bay-kolyo",
    name: "Бай Коля",
    role: "Домоуправителят",
    age: 67,
    frameColor: "#6B5B4B",
    portrait: "/characters/bay-kolyo.webp",
    alt: "Бай Коля, домоуправителят, с каскет, вдигнати вежди и бележник, до пощенските кутии във входа",
    phrase: "Записвам си.",
    caption: "Всичко в блока минава през бележника му.",
    focusX: 42,
    active: true,
  },
  {
    id: "lelya-vili",
    name: "Леля Вили",
    role: "Фризьорката",
    age: 47,
    frameColor: "#A3236E",
    portrait: "/characters/lelya-vili.webp",
    alt: "Леля Вили, фризьорката, със зелени очила, къдрава коса, ножица и розов сешоар в салона си",
    phrase: "Седни, мило, разказвай.",
    caption: "Всичко се казва на стола.",
    active: true,
  },
];

export const activeCharacters = characters.filter((c) => c.active);

export function getCharacter(id: string): Character | undefined {
  return characters.find((c) => c.id === id);
}
