import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { categories, categoryDot, categoryIconColour, categoryLabel } from "@/data/categories";
import type { Question } from "@/lib/content";
import { visibleQuestions } from "@/lib/pick";
import { cn } from "@/lib/utils";

import { EmptyState } from "./states";

/**
 * Closed by default: only the search box and the grid of category tiles show. A tile opens its category (one at a
 * time, a second tap closes it); search matches question text and category names across the list.
 * The search text lives only in this component: it filters the loaded list and goes nowhere else.
 */
export function QuestionPicker({
  questions,
  selectedId,
  resultsAboveCategories = false,
  onSelect,
}: {
  questions: Question[];
  selectedId?: string | undefined;
  resultsAboveCategories?: boolean;
  onSelect: (question: Question) => void;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const visible = useMemo(() => visibleQuestions(questions, category, search), [questions, category, search]);
  const searching = search.trim() !== "";

  return (
    <section aria-label="Избор на въпрос" className="flex flex-col gap-4">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Търси въпрос"
          aria-label="Търси въпрос"
          autoComplete="off"
          className="h-[52px] rounded-lg border-border bg-card/85 pl-12 text-base shadow-row focus-visible:ring-3 focus-visible:ring-ring/40 md:text-base"
        />
      </div>

      <div
        role="group"
        aria-label="Категории"
        className={cn(
          "grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6",
          resultsAboveCategories && "lg:order-last",
        )}
      >
        {categories.map(({ id, chip, icon: Icon, dot }) => {
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(active ? null : id)}
              className={cn(
                "flex h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 outline-hidden transition-[transform,box-shadow,background-color] duration-200 focus-visible:ring-3 focus-visible:ring-ring/40",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : "border-border bg-background text-foreground hover:-translate-y-0.5 hover:bg-cream-deep hover:shadow-row active:-translate-y-0.5 active:bg-cream-deep",
              )}
            >
              <Icon
                className={cn("size-6 shrink-0", active ? "text-primary-foreground" : categoryIconColour(dot))}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap text-[clamp(12px,3.6vw,15px)] leading-none font-semibold">
                {chip}
              </span>
            </button>
          );
        })}
      </div>

      {!searching && category === null ? null : visible.length === 0 ? (
        searching ? (
          <EmptyState title="Нищо не намерих.">Опитай с друга дума.</EmptyState>
        ) : (
          <EmptyState title="Тук още няма въпроси.">Опитай с друга категория.</EmptyState>
        )
      ) : (
        // Keyed so the short entrance replays for each category, but not on every typed letter.
        <ul key={searching ? "search" : category} className="grid animate-reveal gap-2 min-[720px]:grid-cols-2">
          {visible.map((q) => {
            const selected = q.id === selectedId;
            return (
              <li key={q.id} className="min-[720px]:last:odd:col-span-2">
                <button
                  type="button"
                  onClick={() => onSelect(q)}
                  aria-pressed={selected}
                  className={cn(
                    "grid h-full min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-4 py-2 text-left text-base outline-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-soft focus-visible:ring-3 focus-visible:ring-ring/40",
                    selected
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : "border-border bg-card/90 text-foreground shadow-row",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 rounded-full",
                      selected ? "bg-primary-foreground" : categoryDot(q.category),
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block">{q.text}</span>
                    <span
                      className={cn(
                        "mt-1 block text-xs font-medium",
                        selected ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                    >
                      {categoryLabel(q.category)}
                    </span>
                  </span>
                  <ChevronRight
                    className={cn("size-5 shrink-0", selected ? "opacity-80" : "text-muted-foreground")}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
