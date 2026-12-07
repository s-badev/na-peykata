import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { activeCharacters } from "@/data/characters";
import { APP_NAME } from "@/data/texts";
import { Route as ChatRoute } from "@/routes/chat.$heroId";
import { Route as HomeRoute } from "@/routes/home";

async function renderPage(path: string) {
  const Home = HomeRoute.options.component;
  const Chat = ChatRoute.options.component;
  if (!Home || !Chat) throw new Error("Expected Home and Chat to have route components");

  const root = createRootRoute();
  const routeTree = root.addChildren([
    createRoute({ getParentRoute: () => root, path: "/home", component: Home }),
    createRoute({ getParentRoute: () => root, path: "/chat/$heroId", component: Chat }),
  ]);
  const queryClient = new QueryClient();
  queryClient.setQueryData(["questions"], []);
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

describe("Home hero grid", () => {
  it("renders all twenty heroes as ordered chat links without carousel controls or overflow", async () => {
    await renderPage("/home");

    const section = await screen.findByRole("region", { name: "Всички са тук и слушат." });
    const grid = within(section).getByRole("list");
    const links = within(grid).getAllByRole("link");
    expect(links).toHaveLength(20);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      activeCharacters.map(({ id }) => `/chat/${id}`),
    );
    expect(links.map((link) => within(link).getByRole("heading").textContent)).toEqual(
      activeCharacters.map(({ name }) => name),
    );
    expect(grid).toHaveClass("grid-cols-1", "md:grid-cols-4", "xl:grid-cols-5");
    expect(within(section).queryByRole("button")).not.toBeInTheDocument();
    expect(within(section).queryByRole("progressbar")).not.toBeInTheDocument();
    expect(
      section.querySelector('[aria-roledescription="carousel"], [class*="overflow-x-"]'),
    ).toBeNull();
    expect(grid).not.toHaveAttribute("data-scroll-restoration-id");
    expect(Array.from(grid.querySelectorAll('img[loading="eager"]'))).toHaveLength(5);
    expect(Array.from(grid.querySelectorAll('img[loading="lazy"]'))).toHaveLength(15);
  });
});
