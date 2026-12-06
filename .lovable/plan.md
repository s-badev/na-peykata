# Кой да те изслуша? — plan (Supabase content, no AI at runtime)

Bulgarian-only, mobile-first (375 px first, then desktop as a centred column of about 480 px on the cream background). Nothing is built yet, so this plan covers the whole app with the change request folded in. No accounts, no AI calls, no text typed by visitors is stored or sent anywhere.

## Screen flow

```text
Welcome (disclaimer, 18+ checkbox, "Разбрах")
   |
   v
Home ── "Въпрос на деня" card ─────────────> Council for that question
   |── Зарчето (random question + hero) ───> Chat with that answer
   |── Question picker: pick a question
   |        |── "Съвет на квартала" ───────> Council for that question
   |        v
   |   Hero select (5 active, 3 "скоро", Класация below)
   |        v
   +──────> Chat (portrait, "typing…" ~1.2 s, reply, quote)
                |── "Сподели"          ──> Share card ──> share / download PNG
                |── "Питай друг герой" ──> Hero select (same question kept)
                +── "Нов въпрос"       ──> question picker on the same chat screen

Every reply screen: help strip ──> /pomosht (crisis screen, open without the 18+ step)
```

## Screens

1. **Welcome** — title, bench row (five initial tiles plus the empty seat, optional slot for one wide bench image), disclaimer card, checkbox "Навършил съм 18 години", button "Разбрах" (disabled until ticked). Every screen except /pomosht sends an unconfirmed visitor here.
2. **Home** — "Въпрос на деня" card, dice button "Зарчето", question picker, and after a question is chosen two buttons: pick a hero, or "Съвет на квартала".
3. **Question picker** (Home and Chat) — eight category chips (Работа, Връзки, Семейство, Приятели, Пари, Настроение, Български въпроси, Далеч от България), a search box that filters the already loaded questions on the device only, and a tappable list.
4. **Hero select** — 2-column cards with name, role, phrase and frame colour; Професора, Мими and Бай Стоян greyed with "скоро" and not tappable. Below: **Класация**, a ranked list with portrait and total votes, or an empty state when nobody has voted.
5. **Chat** — hero header in the frame colour (plum text on Бай Митко's gold), the question, typing state for about 1.2 s, the pre-written reply with the quote highlighted, then "Сподели", "Питай друг герой", "Нов въпрос", and the help strip. Opened without a question, it shows the picker.
6. **Council** — three random different heroes answer one question, stacked on phones and side by side on desktop. Under them "Кой отговори най-добре?" with one button per shown hero; after a tap, totals appear as simple bars in the hero frame colours with a thank-you line. Tapping another hero replaces the vote.
7. **Share card** — 1080x1350: portrait, question text, quote in large Lora Italic, hero name and role, mark "Измислен герой · Не е терапия". Preview scaled down, saved as PNG in the browser, phone share sheet with a download fallback.
8. **Crisis screen (/pomosht)** — unchanged: your title, text, five rows, the "Обади се на 112" button and the visible "Върни се към героите" link. No hero, share or humour.

States on every screen that loads content: skeleton placeholders, a friendly Bulgarian error with a retry button when the content cannot be reached, and an empty state when no question matches the search.

## Rules for the content

- **Въпрос на деня**: among active questions in their set order, the one at position (days since 2026-01-01) % (number of active questions).
- **Зарчето**: one random active question and one random active hero.
- **Several variants** of a hero's answer to a question: one is picked at random.
- **Votes**: one per device per question; a new choice replaces the old one. The device's last choice per question is remembered on the device so the chosen button stays marked.
- **Disclaimer**, everywhere it appears, exactly: "Това е развлечение, а не терапия. Героите са измислени, а отговорите са написани предварително с помощта на изкуствен интелект. Не заместват психолог, лекар или близък човек."
- **Help strip**: "Измислени герои за развлечение · Не е терапия", followed by the link "Нужна ти е помощ?" to /pomosht.

## What changes from the earlier plan

- The free-text field, the three preset topic buttons, the mock `talk()` and the 15 replies kept in a file are dropped; all replies come from your Supabase content.
- With no typed problems there is nothing to scan for risk, so the crisis screen is reached through the help strip and /pomosht only.
- No conversation history is kept, so the "Изчисти историята" link is dropped. The device keeps only the 18+ confirmation, the device id and its own vote choices.
- The Welcome footer line uses the new wording "Измислени герои за развлечение · Не е терапия".
- Design, palette, fonts, hero data, portraits placeholders and the crisis text stay as agreed.

## Technical details

Checked now: the project is still the starter template (only the `/` placeholder route); the Supabase connection added `src/integrations/supabase/client.ts` and `@supabase/supabase-js` is installed; the database holds 12 active questions across all 8 categories, 12 answers per hero (60), 0 votes; `anon` may execute `cast_vote`, `vote_totals`, `hero_leaderboard`; `answers` and `questions` have read-only policies and `votes` has none. First build step: confirm with the publishable key that questions and answers are readable from the app.

Routes:

```text
src/routes/index.tsx         Welcome
src/routes/home.tsx          Home
src/routes/heroes.tsx        Hero select + Класация
src/routes/chat.$heroId.tsx  Chat (search: q = question id, optional)
src/routes/council.tsx       Council (search: q = question id)
src/routes/share.tsx         Share card (search: q, hero)
src/routes/pomosht.tsx       Crisis screen, no age gate
```

Only question and hero ids travel in the address; search text never leaves the component state and is not logged.

Components (`src/components/`):

```text
AppShell, BenchRow, HeroPortrait, HeroCard, AgeGate, DisclaimerCard
QuestionPicker (CategoryChips, QuestionSearch, QuestionList)
QuestionOfTheDay, DiceButton
ChatHeader, ReplyBubble, TypingIndicator, ReplyActions, HelpLine
CouncilAnswers, VotePanel (buttons + bars), Leaderboard
ShareCard, CrisisScreen
LoadingSkeleton, ErrorState, EmptyState
```

Data and logic:

```text
src/data/characters.ts   8 heroes: id, name, role, age, frameColor, portrait, phrase, active
src/data/categories.ts   8 category ids and Bulgarian labels
src/data/crisis.ts       crisis text, with "TODO: verify every number by phone before launch"
src/lib/supabase.ts      the single client: re-exports the generated one, no second instance
src/lib/content.ts       getQuestions, getAnswers, getAnswer, castVote, getVoteTotals, getLeaderboard (typed)
src/lib/device.ts        "kvartal_device" id via crypto.randomUUID, try/catch, in-memory fallback
src/lib/pick.ts          question of the day, dice, three random heroes, random variant
src/lib/age-gate.ts      18+ flag on the device, read after load
src/lib/share-image.ts   draws the card on a canvas and exports PNG
public/characters/       portraits, added later
```

- The share image is drawn directly on a canvas instead of using an image library, because no new dependencies are allowed.
- Content is read with the existing query layer (cached lists, pending and error states); votes are sent from the browser through the three functions only. No tables are read or written for votes, no schema or policy changes, no migrations, no server functions, no AI.
- Hero ids match the database: baba-gica, lelya-penka, bate-zhoro, bay-mitko, niki.
- Colours as oklch tokens in `src/styles.css`, one per hero frame colour; fonts through links in the page head with Cyrillic; Lucide icons only.
- Tests: question of the day index for a given date and count; dice and council pick only active heroes, three different ones; random variant stays within the hero's answers; device id falls back when storage fails; the 18+ gate blocks every screen except /pomosht.
- Final report: files changed and how to test opening a question, the dice, voting in the council and the leaderboard.

## Optional ideas

- Show the "Нужна ти е помощ?" link next to the search box when the typed search contains worrying words, checked on the device only and never stored.
