import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { activeCharacters, getCharacter } from "@/data/characters";
import { DUTY_THOUGHTS } from "@/data/duty-thoughts";
import { APP_NAME } from "@/data/texts";
import * as content from "@/lib/content";
import type { Answer } from "@/lib/content";
import * as dutyHero from "@/lib/duty-hero";
import { validateChatSearch, validateQuestionSearch } from "@/lib/search";
import { Route as ChatRoute } from "@/routes/chat.$heroId";
import { Route as HeroesRoute } from "@/routes/heroes";
import { Route as HomeRoute } from "@/routes/home";

const question = {
  id: "dom-susedite-shumyat",
  category: "dom",
  text: "Съседите вдигат шум",
  sort: 1,
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function renderPage(path: string, answers: Answer[] | null = []) {
  const Home = HomeRoute.options.component;
  const Chat = ChatRoute.options.component;
  const Heroes = HeroesRoute.options.component;
  if (!Home || !Chat || !Heroes) throw new Error("Expected the routes to have components");

  const root = createRootRoute();
  const routeTree = root.addChildren([
    createRoute({ getParentRoute: () => root, path: "/home", component: Home }),
    createRoute({ getParentRoute: () => root, path: "/chat/$heroId", component: Chat, validateSearch: validateChatSearch }),
    createRoute({
      getParentRoute: () => root,
      path: "/heroes",
      component: Heroes,
      validateSearch: validateQuestionSearch,
    }),
  ]);
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
  queryClient.setQueryData(["questions"], [question]);
  if (answers) queryClient.setQueryData(["answers", question.id], answers);
  queryClient.setQueryData(["leaderboard"], []);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe("Page headers", () => {
  it("starts Home with the brand title and has no separate navigation or divider", async () => {
    await renderPage("/home");

    const heading = await screen.findByRole("heading", { level: 1, name: "На пейката" });
    const main = screen.getByRole("main");
    expect(heading.parentElement?.firstElementChild).toHaveTextContent("Кой да те изслуша днес?");
    expect(main.previousElementSibling).toBeNull();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole("link", { name: APP_NAME })).not.toBeInTheDocument();
  });

  it("keeps the sticky navigation, brand link and bench link in a hero chat", async () => {
    await renderPage("/chat/baba-gica");

    await screen.findByRole("heading", { level: 1, name: "Баба Гица" });
    const nav = screen.getByRole("navigation", { name: "Основна навигация" });
    expect(nav).toHaveClass("sticky", "border-b");
    expect(within(nav).getByRole("link", { name: APP_NAME })).toHaveAttribute("href", "/home");
    expect(within(nav).getByRole("link", { name: "Обратно към пейката" })).toHaveAttribute(
      "href",
      "/home",
    );
  });
});

describe("Hero cards", () => {
  it("renders twenty quoted Home cards as ordered chat links without a carousel", async () => {
    vi.stubGlobal("innerWidth", 390);
    await renderPage("/home");

    const section = await screen.findByRole("region", { name: "Всички са тук и слушат." });
    const grid = within(section).getByRole("list");
    const links = within(grid).getAllByRole("link");
    expect(links).toHaveLength(20);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      activeCharacters.map(({ id }) => `/chat/${id}?q=${question.id}`),
    );
    expect(links.map((link) => within(link).getByRole("heading").textContent)).toEqual(
      activeCharacters.map(({ name }) => name),
    );
    expect(grid).toHaveClass("grid-cols-1", "md:grid-cols-3", "xl:grid-cols-5");
    for (const [index, hero] of activeCharacters.entries()) {
      expect(links[index]).toHaveAccessibleName(`${hero.name}, ${hero.role}`);
      const quote = within(grid).getByText(`„${hero.caption}“`);
      expect(quote.closest("blockquote")).toBeInTheDocument();
      expect(quote).toHaveClass("line-clamp-2", "md:line-clamp-3");
    }
    expect(within(section).queryByRole("button")).not.toBeInTheDocument();
    expect(within(section).queryByRole("progressbar")).not.toBeInTheDocument();
    expect(
      section.querySelector('[aria-roledescription="carousel"], [class*="overflow-x-"]'),
    ).toBeNull();
    expect(grid).not.toHaveAttribute("data-scroll-restoration-id");
    expect(grid.querySelectorAll('img[loading="eager"]')).toHaveLength(1);
    expect(grid.querySelectorAll('img[loading="lazy"]')).toHaveLength(19);
  });

  it("shows the same quotes in the hero picker and carries the chosen question into chat", async () => {
    vi.stubGlobal("innerWidth", 1280);
    await renderPage(`/heroes?q=${question.id}`);

    const section = await screen.findByRole("region", { name: "На пейката" });
    expect(screen.getByTestId("carried-question")).toHaveTextContent(question.text);
    const links = within(section).getAllByRole("link");
    expect(links).toHaveLength(20);
    for (const [index, hero] of activeCharacters.entries()) {
      expect(links[index]).toHaveAttribute("href", `/chat/${hero.id}?q=${question.id}`);
      expect(links[index]?.querySelector("blockquote")).toHaveTextContent(`„${hero.caption}“`);
    }
    expect(section.querySelectorAll('img[loading="eager"]')).toHaveLength(4);
  });
});

describe("Bench question trio", () => {
  const candidates = activeCharacters.slice(0, 7);
  const answers: Answer[] = candidates.map(({ id, name }, index) => ({
    id: index + 1,
    questionId: question.id,
    heroId: id,
    variant: 1,
    reply: `Отговор от ${name}.`,
    quote: `Реплика от ${name}.`,
  }));
  const panel = () => screen.getByRole("region", { name: "Пейката отговаря" });
  const trigger = () => screen.getByRole("button", { name: /Питай пейката: виж какво казват трима от квартала/ });
  const names = () => within(panel()).getAllByRole("heading", { level: 3 }).map((node) => node.textContent);

  it("labels the question as addressed to the bench and gives the open trio a visible title", async () => {
    await renderPage("/home", answers);
    expect(within(trigger()).getByText("Въпрос към пейката", { exact: true })).toBeVisible();
    expect(within(trigger()).getByText("Питай пейката: виж какво казват трима от квартала", { exact: true })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Пейката отговаря" })).not.toBeInTheDocument();

    fireEvent.click(trigger());
    expect(within(panel()).getByRole("heading", { level: 2, name: "Пейката отговаря" })).toBeVisible();
  });

  it("draws a new trio on open and refresh, and closes or restores focus from the panel", async () => {
    await renderPage("/home", answers);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    trigger().focus();
    fireEvent.click(trigger());
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-controls", panel().id);
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(panel()).toHaveAttribute("aria-live", "polite");

    const first = names();
    expect(new Set(first).size).toBe(3);
    for (const card of within(panel()).getAllByRole("article")) {
      const name = within(card).getByRole("heading").textContent;
      const answer = answers.find((item) => item.reply === `Отговор от ${name}.`);
      expect(within(card).getByTestId("reply")).toHaveTextContent(answer!.reply);
      expect(within(card).getByRole("link", { name: `Питай ${name}` })).toHaveAttribute(
        "href", `/chat/${answer!.heroId}?q=${question.id}&a=${answer!.id}`,
      );
    }

    fireEvent.click(within(panel()).getByRole("button", { name: "Нови трима" }));
    const second = names();
    expect(second).toHaveLength(3);
    expect(second.every((name) => !first.includes(name))).toBe(true);

    const close = within(panel()).getByRole("button", { name: "Затвори" });
    close.focus();
    fireEvent.click(close);
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger());
    expect(names().every((name) => !second.includes(name))).toBe(true);
    fireEvent.keyDown(within(panel()).getAllByRole("link")[0]!, { key: "Escape" });
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger());
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("shows only the active heroes who answered, even when there are fewer than three", async () => {
    await renderPage("/home", [
      ...answers.slice(0, 2),
      { ...answers[0]!, id: 100, heroId: "retired-hero" },
    ]);
    fireEvent.click(trigger());
    expect(names()).toHaveLength(2);
    expect(names()).toEqual(expect.arrayContaining(candidates.slice(0, 2).map(({ name }) => name)));
  });

  it("shows loading, handles a failed answer request and retries", async () => {
    let rejectRequest: (error: Error) => void = () => undefined;
    vi.spyOn(content, "getAnswers")
      .mockReturnValueOnce(new Promise((_, reject) => { rejectRequest = reject; }))
      .mockResolvedValue(answers);
    await renderPage("/home", null);
    fireEvent.click(trigger());
    expect(within(panel()).getByRole("status", { name: "Зареждане" })).toBeVisible();
    await act(async () => rejectRequest(new Error("Connection failed")));
    expect(await within(panel()).findByRole("alert")).toBeVisible();
    fireEvent.click(within(panel()).getByRole("button", { name: "Опитай пак" }));
    expect(await within(panel()).findAllByRole("article")).toHaveLength(3);
  });

  it("shows an empty state when no active heroes have answered", async () => {
    await renderPage("/home");
    fireEvent.click(trigger());
    expect(within(panel()).getByText("За този въпрос още няма отговори от квартала.")).toBeVisible();
  });

  it("keeps the explicit answer variant when a trio link opens chat", async () => {
    const first = answers[0]!;
    const second = { ...first, id: 100, variant: 2, reply: "Вторият вариант на отговора." };
    vi.spyOn(Math, "random").mockReturnValue(0);
    await renderPage(`/chat/${first.heroId}?q=${question.id}&a=${second.id}`, [first, second]);
    expect(await screen.findByTestId("reply", undefined, { timeout: 2500 })).toHaveTextContent(second.reply);
  });
});

describe("Duty hero card", () => {
  it("shows the chosen thought verbatim when there is no answer quote", async () => {
    const hero = getCharacter("bay-stoyan");
    if (!hero) throw new Error("Missing duty hero fixture");
    const thought = DUTY_THOUGHTS["bay-stoyan"][1];
    vi.spyOn(dutyHero, "getDutyHeroForPage").mockReturnValue({ hero, thought, quoteRoll: 0 });

    await renderPage("/home");

    const section = await screen.findByRole("region", { name: "Дежурният на пейката" });
    expect(section.querySelector("blockquote")?.textContent).toBe(thought);
    expect(within(section).getByRole("link", { name: `Попитай ${hero.name}` })).toHaveAttribute(
      "href",
      `/chat/${hero.id}?q=${question.id}`,
    );
  });

  it("reserves the full square portrait and shows the hero's details and question link", async () => {
    const hero = getCharacter("bay-stoyan");
    if (!hero) throw new Error("Missing duty hero fixture");
    const quote = "Спокойно, има начин.";
    vi.spyOn(dutyHero, "getDutyHeroForPage").mockReturnValue({ hero, thought: null, quoteRoll: 0 });

    await renderPage("/home", [
      {
        id: 1,
        questionId: question.id,
        heroId: hero.id,
        variant: 1,
        reply: "Първо виж откъде идва шумът.",
        quote,
      },
    ]);

    const section = await screen.findByRole("region", { name: "Дежурният на пейката" });
    const portrait = within(section).getByRole("img", { name: hero.alt });
    expect(portrait.parentElement).toHaveClass("aspect-square", "self-start");
    expect(portrait).toHaveAttribute("width", "900");
    expect(portrait).toHaveAttribute("height", "900");
    expect(portrait).toHaveClass("object-cover", "object-top");
    expect(within(section).getByRole("heading", { level: 3, name: hero.name })).toBeVisible();
    expect(within(section).getByText(hero.role)).toBeVisible();
    expect(within(section).getByText(`„${quote}“`)).toBeVisible();
    expect(within(section).getByRole("link", { name: `Попитай ${hero.name}` })).toHaveAttribute(
      "href",
      `/chat/${hero.id}?q=${question.id}`,
    );
  });
});
