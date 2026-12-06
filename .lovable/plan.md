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
- The crisis screen offers tap-to-call numbers, a big "Обади се на 112" button and an always visible small link "Върни се към героите" to Home; no hero, no share, no humour.
- Under every chat reply sits a permanent small line "AI герои за развлечение · Не е терапия · Нужна ти е помощ?"; the last part is a link to the crisis screen as a normal page at /pomosht.

## Screens

1. **Welcome** — title, bench illustration slot with the 5 portraits in a row and one empty seat at the end, a short disclaimer card above the checkbox ("Това е развлечение, а не терапия. Героите са измислени и отговарят с помощта на изкуствен интелект. Не заместват психолог, лекар или близък човек. Ако си в опасност, звънни на 112."), checkbox "Навършил съм 18 години", button "Разбрах", footer line "AI герои за развлечение · Не е терапия".
2. **Home** — field "Какво те мъчи днес?", three preset buttons ("Шефът ме тормози", "Скъсах с гаджето", "Днес не съм в настроение"), "Съвет на квартала" button, a primary button to pick a hero, and a small "Изчисти историята" link.
3. **Hero select** — 2-column portrait cards (name, role, signature phrase, frame-colour border); inactive heroes greyed with a "скоро" badge and not tappable.
4. **Chat** — large portrait and name on a header in the hero's frame colour, "typing…" state, reply bubble, then "Сподели", "Питай друг герой", "Нов проблем", and the permanent help line below. Council mode stacks three smaller hero headers, each with its own bubble and its own share button.
5. **Share card** — 1080x1350 card: portrait, quote in large Lora Italic, hero name and role, small "AI герой · Не е терапия" mark. Shown scaled down as a preview, rendered to PNG in the browser, shared through the phone's share sheet with a download fallback.
6. **Crisis screen** — one static component used in two places: in place of the reply when risk is detected, and as the page /pomosht. Title "Тук спираме с шегите.", your text, five rows (label, name, number): 112, 0800 114 66, 116 111, 0800 1 8676 as tap-to-call, and singlestep.bg as a link. Then the big "Обади се на 112" button and the small "Върни се към героите" link. Text is stored exactly as you wrote it, with the note "TODO: verify every number by phone before launch".

## Design system

- Colours: background cream #FFF6E8, surface #FFFFFF, text plum #2B1A1F, secondary text #6B5560, primary burgundy #8E2040, accent gold #D9A441 (decorative only, never text), emerald #1F6B4F, navy #24406B, rose #C2457A.
- Hero frame colours: Баба Гица burgundy, Леля Пенка rose, Бате Жоро emerald, Бай Митко gold, Ники navy. On Бай Митко's gold header the text is plum, never white or gold.
- Fonts: Sofia Sans Extra Condensed 700 for headings, Sofia Sans for text, Lora Italic for quotes, all with Cyrillic.
- Lucide icons only; no emoji, gradients or glass effects. Corners 16-24 px, one soft shadow, touch targets at least 44 px.
- Three more frame colours for the "скоро" heroes: Професора #6B4FBB, Мими #D96C9A, Бай Стоян #0E7C86.
- Until portraits arrive, each portrait slot shows a flat frame-colour tile with the hero's initial. The bench row is the five tiles plus the empty seat, with an optional slot for one wide bench image later.

## What is mocked now

- `talk(heroId, message)` returns `{ reply, quote, risk }` after a short fake delay, using exactly your 15 replies and quotes, unchanged.
- Preset "Днес не съм в настроение" gives reply 1, "Шефът ме тормози" reply 2, "Скъсах с гаджето" reply 3. Any typed text cycles 1, 2, 3 per hero.
- `risk` in the mock comes from a small list of Bulgarian risk phrases checked before any reply is picked, so the crisis screen is reachable and testable.
- "Съвет на квартала" picks three random heroes out of the five active ones, no repeats; if any returns risk, the crisis screen replaces all three.
- Portraits and the bench image are placeholders until you send them.
- Професора, Мими and Бай Стоян appear greyed with "скоро" and cannot be tapped.

## Technical details

Pages (each with its own Bulgarian title and description):

```text
src/routes/index.tsx        Welcome
src/routes/home.tsx         Home
src/routes/heroes.tsx       Hero select
src/routes/chat.$heroId.tsx Chat with one hero
src/routes/council.tsx      Council chat
src/routes/share.tsx        Share card preview
src/routes/pomosht.tsx      Crisis screen as a normal page
```

Crisis is one component: Chat and Council render it in place of the reply when risk is found (so it cannot be skipped), and /pomosht renders the same component as a page. /pomosht is reachable without the 18+ confirmation.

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
HelpLine          permanent line under replies with the /pomosht link
DisclaimerCard    Welcome disclaimer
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
- Tests: the risk check sends risky text to the crisis screen and never to a hero; `talk` returns the agreed shape; each preset maps to its reply number and typed text cycles 1, 2, 3; the council picks three different active heroes; the 18+ gate blocks the other screens.
- No Lovable Cloud, no AI calls in this step.

## Decisions (all questions answered)

- Hero roles, ages and signature phrases: as you supplied, for the five active and three "скоро" heroes.
- Crisis text, mock replies and quotes: yours, word for word.
- History is kept quietly on the device only, with the "Изчисти историята" link on Home.
- Portraits and the bench scene come from you later; nothing is generated in their place.
