# Кой да те изслуша? — plan

Bulgarian-only, mobile-first (375 px first, then desktop as a centred column, max about 480 px, with the cream background around it). No accounts, no backend in this step.

## Screen flow

```text
Welcome (18+ checkbox, Continue)
   |
   v
Home ── type a problem or tap a preset topic
   |            |
   |            +── "Съвет на квартала" ──> Council chat (3 heroes answer together)
   v
Hero select (2-column grid, 5 active, others "скоро")
   |
   v
Chat (portrait + name, "typing…", reply bubble)
   |── "Сподели"          ──> Share card preview ──> share / download PNG
   |── "Питай друг герой" ──> Hero select (same problem kept)
   +── "Нов проблем"      ──> Home (field cleared)

Any reply with risk ──> Crisis screen (static, replaces the hero, no AI call)
```

- Welcome shows only until the 18+ box is ticked and Continue is pressed; after that the app opens on Home. Every other screen sends a visitor who has not confirmed back to Welcome.
- Continue stays disabled until the box is ticked.
- Home's field must have text (typed or from a preset) before either button is enabled.
- The crisis screen offers tap-to-call numbers and one quiet "Назад към началото" button; no hero, no share.

## Screens

1. **Welcome** — title, bench illustration slot with the 5 portraits in a row and one empty seat at the end, checkbox "Навършил съм 18 години", continue button, footer line "AI герои за развлечение · Не е терапия".
2. **Home** — field "Какво те мъчи днес?", three preset buttons ("Шефът ме тормози", "Скъсах с гаджето", "Днес не съм в настроение"), "Съвет на квартала" button, and a primary button to pick a hero.
3. **Hero select** — 2-column portrait cards (name, role, signature phrase, frame-colour border); inactive heroes greyed with a "скоро" badge and not tappable.
4. **Chat** — large portrait and name on a header in the hero's frame colour, "typing…" state, reply bubble, then "Сподели", "Питай друг герой", "Нов проблем". Council mode stacks three smaller hero headers, each with its own bubble and its own share button.
5. **Share card** — 1080x1350 card: portrait, quote in large Lora Italic, hero name and role, small "AI герой · Не е терапия" mark. Shown scaled down as a preview, rendered to PNG in the browser, shared through the phone's share sheet with a download fallback.
6. **Crisis screen** — separate static component with a calm message and the helplines 112, 0800 114 66, 116 111, 0800 1 8676. Text lives in its own file so a person can edit it; nothing on it comes from AI.

## Design system

- Colours: background cream #FFF6E8, surface #FFFFFF, text plum #2B1A1F, secondary text #6B5560, primary burgundy #8E2040, accent gold #D9A441 (decorative only, never text), emerald #1F6B4F, navy #24406B, rose #C2457A.
- Hero frame colours: Баба Гица burgundy, Леля Пенка rose, Бате Жоро emerald, Бай Митко gold, Ники navy. On Бай Митко's gold header the text is plum, never white or gold.
- Fonts: Sofia Sans Extra Condensed 700 for headings, Sofia Sans for text, Lora Italic for quotes, all with Cyrillic.
- Lucide icons only; no emoji, gradients or glass effects. Corners 16-24 px, one soft shadow, touch targets at least 44 px.
- Until portraits arrive, each portrait slot shows a flat frame-colour tile with the hero's initial.

## What is mocked now

- `talk(heroId, message)` returns `{ reply, quote, risk }` after a short fake delay, cycling through three written replies per hero (15 in total, in Bulgarian, humour plus one small kind step). `quote` is the short line used on the share card.
- `risk` in the mock comes from a small list of Bulgarian risk phrases checked before any reply is picked, so the crisis screen is reachable and testable.
- "Съвет на квартала" calls `talk` for three heroes; if any returns risk, the crisis screen replaces all three.
- Portraits and the bench illustration are placeholders.
- Inactive "скоро" heroes: placeholder entries.

## Technical details

Pages (each with its own Bulgarian title and description):

```text
src/routes/index.tsx        Welcome
src/routes/home.tsx         Home
src/routes/heroes.tsx       Hero select
src/routes/chat.$heroId.tsx Chat with one hero
src/routes/council.tsx      Council chat
src/routes/share.tsx        Share card preview
```

Crisis is a component rendered by Chat and Council in place of the reply, not a page, so it can never be skipped by a link.

Components (`src/components/`):

```text
AppShell          centred mobile column, cream background
BenchRow          5 portraits + empty seat
HeroPortrait      portrait or initial fallback, frame colour, sizes
HeroCard          grid card with "скоро" badge
AgeGate           checkbox + continue
ProblemInput      field + preset topic buttons
ChatHeader        portrait, name, role on frame colour
ReplyBubble       reply text
TypingIndicator   "typing…" state
ReplyActions      Сподели / Питай друг герой / Нов проблем
ShareCard         1080x1350 layout
CrisisScreen      static helplines and message
```

Data and logic:

```text
src/data/characters.ts     id, name, role, age, frameColor, portrait, phrase, active
src/data/mock-replies.ts   three replies per hero
src/data/crisis.ts         helplines and crisis text
src/lib/talk.ts            talk(heroId, message) -> { reply, quote, risk }; mock behind the final signature
src/lib/risk.ts            mock risk phrase check
src/lib/history.ts         conversation history and 18+ flag in localStorage, read only in the browser
src/lib/share-image.ts     ShareCard -> PNG (html-to-image), Web Share with download fallback
public/characters/         portraits, added later
```

- Colours go in `src/styles.css` as tokens (converted to oklch), including one token per hero frame colour; components use tokens only.
- Fonts load through links in the page head, with Cyrillic subsets; the share image waits for fonts before rendering.
- The current problem text travels between screens in browser session state, not in the address bar, so it is never sent to a server or kept in links.
- localStorage is read after the page loads to avoid a mismatch between server and browser output.
- Tests: the risk check sends risky text to the crisis screen and never to a hero; `talk` returns the agreed shape; the 18+ gate blocks the other screens.
- No Lovable Cloud, no AI calls in this step.

## Questions still open

1. Are the hero-to-name pairings right: Баба Гица = grandma on the bench, Леля Пенка = neighbourhood aunt, Бате Жоро = gym trainer, Бай Митко = taxi driver, Ники = old friend? I also need each hero's age and signature phrase, or permission to write them.
2. Who writes the crisis text and what does each helpline stand for? I will place the four numbers with placeholder wording clearly marked as needing your text.
3. Which three heroes answer in "Съвет на квартала": fixed, random, or chosen by the user? Default: three at random.
4. How many "скоро" heroes should the grid show, and who are they? Default: three unnamed placeholders.
5. May I write the 15 mock replies myself, or will you supply them?
6. Should history be visible to the user (a list of past conversations with a delete button), or only kept quietly? Default: kept quietly, with a "clear history" link on Home.
7. Bench illustration: will you supply it with the portraits, or should I generate one in the claymation style?
