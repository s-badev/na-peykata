// TODO: verify every number by phone before launch
// Written by people, not by AI. Keep the wording exactly as supplied.
export interface CrisisRow {
  label: string;
  name: string;
  display: string;
  href: string;
  kind: "phone" | "link";
}

export const crisis = {
  title: "Тук спираме с шегите.",
  text: "Това, което написа, е важно и заслужава истински човек насреща. Не си сам/сама. Ето къде могат да те изслушат сега:",
  rows: [
    {
      label: "Непосредствена опасност",
      name: "Спешни служби",
      display: "112",
      href: "tel:112",
      kind: "phone",
    },
    {
      label: "Психологическа подкрепа за всички",
      name: "Горещата линия на Българския Червен кръст",
      display: "0800 114 66",
      href: "tel:080011466",
      kind: "phone",
    },
    {
      label: "За деца и младежи (и родители)",
      name: "Национална телефонна линия за деца, денонощно",
      display: "116 111",
      href: "tel:116111",
      kind: "phone",
    },
    {
      label: "Насилие, включително домашно",
      name: "Национална гореща линия за пострадали от насилие",
      display: "0800 1 8676",
      href: "tel:080018676",
      kind: "phone",
    },
    {
      label: "ЛГБТИ младежи",
      name: "Single Step, онлайн чат",
      display: "singlestep.bg",
      href: "https://singlestep.bg",
      kind: "link",
    },
  ] satisfies CrisisRow[],
  callLabel: "Обади се на 112",
  callHref: "tel:112",
  backLabel: "Върни се към героите",
};
