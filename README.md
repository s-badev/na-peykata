# 🪑 На пейката — Кой да те изслуша?

[![Отвори „На пейката“](https://img.shields.io/badge/Live%20Demo-Na%20Peykata-782B48?style=for-the-badge&logo=netlify&logoColor=white)](https://na-peykata.netlify.app/)

**Сайт:** [na-peykata.netlify.app](https://na-peykata.netlify.app/)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack-Start-FF4154)](https://tanstack.com/start)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Content%20and%20Votes-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)

> **Пейката пред блока е пълна. Сядай.** Избери въпрос и виж какво ще ти кажат Баба Гица, Бате Жоро, Професора или някой от останалите съседи.

„На пейката“ е българско развлекателно уеб приложение с двайсет илюстрирани квартални герои. Всеки отговаря в собствен стил. Можеш да избереш един герой, да сравниш три гледни точки в „Квартален съвет“ или да оставиш зарчето да избере вместо теб.

**English summary.** A Bulgarian-language web app with twenty fictional neighborhood characters, prewritten answers, a three-character council, voting and shareable quote cards.

---

## 🖼️ Екрани

| Добре дошъл на пейката | Героите на квартала |
| --- | --- |
| ![Начален екран с илюстрираните герои на кварталната пейка](docs/screenshots/welcome-desktop.webp) | ![Портрети на героите в каталога](docs/screenshots/heroes-desktop.webp) |

<p align="center">
  <img src="docs/screenshots/home-mobile.webp" alt="Мобилен изглед с „Въпрос към пейката“ и зарчето" width="260" /><br />
  <sub>„Въпрос към пейката“ на телефон</sub>
</p>

---

## ✨ Основни функции

- **Двайсет герои.** Избери съсед по портрет, реплика или характер и отвори неговия разговор.
- **Въпрос към пейката и категории.** При всяко пълно зареждане виждаш случаен въпрос от 108-те активни въпроса в 18 категории. Отвори картата, за да прочетеш три отговора един до друг, или избери герой от мрежата, за да го попиташ.
- **Зарчето.** Сменя въпроса, докато панелът с тримата е отворен. При затворен панел избира герой и въпрос за изненадващ отговор.
- **Квартален съвет.** Трима герои отговарят на един въпрос. Можеш да гласуваш за любимия си отговор. При нов избор гласът от същото устройство заменя предишния за този въпрос.
- **Картички за споделяне.** Избраният цитат и портретът на героя се оформят като изображение, което можеш да запазиш.

### 🧭 От въпрос до отговор

```mermaid
flowchart TD
  A["Избери въпрос"] --> B["Избери герой"]
  A --> C["Отвори Квартален съвет"]
  D["Хвърли зарчето"] --> E
  B --> E["Прочети отговора"]
  C --> F["Сравни три отговора"]
  F --> G["Гласувай"]
  F --> H["Направи картичка"]
  E --> H
```

---

## 🌐 Страници

| Страница | Адрес | Какво съдържа |
| --- | --- | --- |
| Добре дошъл | [`/`](https://na-peykata.netlify.app/) | Интерактивна сцена с героите и потвърждение за 18+ |
| На пейката | [`/home`](https://na-peykata.netlify.app/home) | Въпрос към пейката, зарче и категории |
| Героите | [`/heroes`](https://na-peykata.netlify.app/heroes) | Всички герои и обща класация |
| Разговор | `/chat/:heroId` | Въпроси и отговори на избран герой |
| Квартален съвет | [`/council`](https://na-peykata.netlify.app/council) | Три отговора на един въпрос и гласуване |
| Сподели | `/share` | Картичка за вече избран отговор |

---

## 🏗️ Архитектура

Въпросите и отговорите идват от Supabase. Отговорите са подготвени предварително с помощта на AI. React Query зарежда съдържанието в браузъра. Приложението работи без потребителски акаунти и без извикване на AI модел. Гласуването използва идентификатор на браузъра, а потвърждението за възраст се пази локално.

Полето за търсене се включва чрез `SHOW_SEARCH` в `src/data/settings.ts`. При включено поле въведеният текст остава в интерфейса.

| Път | Отговорност |
| --- | --- |
| [`src/routes/`](src/routes) | Страници и маршрути в TanStack Start |
| [`src/data/characters.ts`](src/data/characters.ts) | Имена, портрети и реплики на героите |
| [`public/characters/`](public/characters) | WebP портрети и общата илюстрация на пейката |
| [`src/hooks/use-content.ts`](src/hooks/use-content.ts) и [`src/lib/content.ts`](src/lib/content.ts) | Зареждане на въпроси, отговори и резултати от Supabase |
| [`src/lib/pick.ts`](src/lib/pick.ts) | Правила за въпрос към пейката, зарче, съвет и варианти на отговор |
| [`src/lib/share-image.ts`](src/lib/share-image.ts) | Създаване на картички чрез Canvas |
| [`netlify.toml`](netlify.toml) | Билд за Netlify с Nitro preset `netlify` |

## 🧰 Технологии

| Слой | Технологии |
| --- | --- |
| Интерфейс и маршрути | React 19, TanStack Start, TanStack Router |
| Език, стилове и билд | TypeScript 5, Tailwind CSS 4, Vite 8 |
| Съдържание и гласуване | Supabase, TanStack Query и Supabase RPC |
| Картички | Canvas API |
| Хостинг | Netlify, Nitro |
| Разработка и тестове | Lovable, Bun, Vitest |

---

## 💻 Локално стартиране

Използвай Node.js 22.12+ или 24 LTS и Bun.

```bash
git clone https://github.com/s-badev/na-peykata.git
cd na-peykata
bun install --frozen-lockfile
npm run dev -- --port 8080 --strictPort
```

Отвори [localhost:8080](http://localhost:8080). За зареждане на въпросите и отговорите е нужен достъп до конфигурирания Supabase проект. Клиентът използва публичен publishable ключ.

```bash
npm run test
npm run build
```

Lovable и локалната разработка използват общия клон `main`. Преди редакция синхронизирай клона с `git pull`.

## 🧪 Бърза проверка

1. Влез през началния екран и отвори „Въпрос към пейката“.
2. Намери въпрос с търсачката и избери герой.
3. Отвори „Квартален съвет“ и виж трите отговора.
4. Отвори картичка за споделяне и я запази като изображение.

---

**Автор** · [Стефан Бадев](https://github.com/s-badev)
