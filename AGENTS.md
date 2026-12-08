<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Content reads (`src/lib/content.ts`) run in the browser through `useQuery` hooks in `src/hooks/use-content.ts`, not route loaders: every content screen sits behind the device-only 18+ flag, and needs skeleton, error-with-retry and empty states.
- `src/lib/supabase.ts` re-exports the generated client; never create a second client. Votes go only through the `cast_vote`, `vote_totals`, `hero_leaderboard` RPCs. No migrations, server functions or AI calls.
- The 18+ gate is central: `AgeGuard` in `src/routes/__root.tsx` uses `requiresAgeGate()` from `src/lib/age-gate.ts`. The router can show its 404 before age confirmation.
- Only question, hero and answer ids go in URL search params (`src/lib/search.ts`); text a visitor types stays in component state.
- The Home grid carries the displayed bench question into chat. The `/heroes` grid carries `q` when it shows the "Питаш" note (`carriedQuestion`, `heroChatSearch()` in `src/lib/search.ts`). Home keeps its selection in component state and strips `q` from its own address. With the trio open, the dice changes the displayed question in place. Otherwise it opens a specific question in chat, as does the duty hero's "Попитай" action.
- Picking rules (bench question, duty hero, dice, trio, council heroes, variants) are pure functions in `src/lib/pick.ts`. The bench question and the duty hero keep their choices across client navigation in `src/lib/bench-question.ts` and `src/lib/duty-hero.ts`. The duty pool in `src/data/settings.ts` includes all 20 active heroes, with three thoughts each in `src/data/duty-thoughts.ts`.
- The share image is drawn on a canvas in `src/lib/share-image.ts`; no image library, because new dependencies are not allowed.
- Hero accent colours are `--hero-<id>` tokens in `src/styles.css`, used only for the thin accent line and vote bars, never for shadows or borders, because the owner wants one calm look; `frameColor` hex in `src/data/characters.ts` mirrors them for the canvas only.
- Every card uses the one `shadow-soft` (hover step `shadow-lift`, list rows `shadow-row`); hover on cream surfaces is `bg-cream-deep`, never white.
- List entrances use `rise(index)` from `src/lib/motion.ts` (60 ms stagger, first 8 items only) on the wrapper element.
- Titles go through `PageTitle` / `SectionTitle` in `src/components/SectionTitle.tsx` so sizes and the Lora subline stay the same on every screen.
- Hero portraits are served from `public/characters/` under fixed file names (hero id + `.webp`), with each hero's image path, alt text, caption and bench lines in `src/data/characters.ts`. The welcome illustrations live in `public/scenes/`, with their casts and head positions in `src/data/bench-scenes.ts`. The scene selection survives client navigation via `src/lib/bench-scene.ts`.
- The 20 active heroes are defined in `src/data/characters.ts`. Hero lists, dice and council use that roster. Keep the roster expectations in `src/test/characters.test.ts` and `src/test/pick.test.ts` in sync when it changes.
- Animations are `--animate-*` tokens with their keyframes in `src/styles.css`; one global `prefers-reduced-motion` rule there switches all of them off, so never animate with inline styles or JS timers that ignore it.
- Text on a portrait sits on the `scrim-plum` utility with `text-on-photo`, covering only the bottom edge. Gradients are used for that scrim, `fade-cream` and the fixed backdrop overlay.
- The page background is the single fixed `app-backdrop` element in `RootShell` (`src/routes/__root.tsx`), using the panelka picture with a warm dark overlay. Use `text-on-backdrop` for text directly over it and the regular text colours on cream cards.
- Use `font-display` (Alegreya) for headings and hero names, `font-quote` (Lora italic) for quotes and sublines, and `font-sans` (Sofia Sans) for UI text. `BenchGrid` renders below the bench question and dice.
- The sticky inner navigation and the answer action share `BenchLink`; it returns to the earlier Home history entry when there is one. TanStack Router restores the page scroll.
- Which questions the picker lists is `visibleQuestions()` in `src/lib/pick.ts` (closed by default, one open category, search across all when enabled). `SHOW_SEARCH` lives in `src/data/settings.ts`. Category chips come only from `src/data/categories.ts`, with no "all" chip.
- The Home hero grid scrolls with the page and matches the width of the category grid. It uses one column of horizontal cards on phones, three columns of portrait cards from 768 px, and five from 1280 px.
- An entrance animation goes on a wrapper, never on the element that scales on hover: the animation's transform would cancel the hover.
- The welcome text, footer and share card mark live in `src/data/texts.ts`. `HelpLine` renders the shared footer.
- The 18 category tiles in `QuestionPicker` use a grid (3 / 4 from 640 px / 6 from 1024 px). Use `chip` and `icon` from `src/data/categories.ts`, and keep `chip` on one line at 375 px. Question rows show the question text and category dot. The opened list enters with a single `animate-reveal` on the list, as the owner asked for a 150-200 ms reveal.
- Scope Home readability overrides to `.home-visual`. Home and `/heroes` share `HeroCard` and `Character.caption`. The Home layout uses a horizontal card on phones and a 4:3 portrait above the text from 768 px. The hero picker keeps square portraits.
- ReplyBubble stretching is opt-in for council columns at the existing three-column breakpoint; default chat and mobile bubbles keep their natural height.
