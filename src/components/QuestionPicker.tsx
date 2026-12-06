import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { categories } from "@/data/categories";
import type { Question } from "@/lib/content";
import { cn } from "@/lib/utils";

import { EmptyState } from "./states";

/** The search text lives only in this component: it filters the loaded list and goes nowhere else. */
export function QuestionPicker({
  questions,
  selectedId,
  onSelect,
}: {
  questions: Question[];
  selectedId?: string | undefined;
  onSelect: (question: Question) => void;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const visible = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("bg");
    return questions.filter(
      (q) =>
        (category === null || q.category === category) &&
        (needle === "" || q.text.toLocaleLowerCase("bg").includes(needle)),
    );
  }, [questions, category, search]);

  const chip = (active: boolean) =>
    cn(
      "min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-foreground hover:bg-secondary",
    );

  return (
    <section aria-label="Избор на въпрос" className="space-y-3">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Категории">
        <button type="button" className={chip(category === null)} aria-pressed={category === null} onClick={() => setCategory(null)}>
          Всички
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={chip(category === c.id)}
            aria-pressed={category === c.id}
            onClick={() => setCategory(category === c.id ? null : c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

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
          className="h-12 rounded-2xl border-border bg-card pl-12 text-base md:text-base"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Няма такъв въпрос">Опитай с друга дума или избери друга категория.</EmptyState>
      ) : (
        <ul className="space-y-2">
          {visible.map((q) => (
            <li key={q.id}>
              <button
                type="button"
                onClick={() => onSelect(q)}
                aria-pressed={q.id === selectedId}
                className={cn(
                  "grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 bg-card px-4 py-3 text-left text-base font-medium shadow-soft transition-colors hover:border-primary/50",
                  q.id === selectedId ? "border-primary" : "border-transparent",
                )}
              >
                <span className="min-w-0">{q.text}</span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
