import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { categories, categoryDot } from "@/data/categories";
import type { Question } from "@/lib/content";
import { rise } from "@/lib/motion";
import { cn } from "@/lib/utils";

import { EmptyState } from "./states";

const chips: { id: string | null; chip: string }[] = [{ id: null, chip: "Всички" }, ...categories];
// The last two chips wrap together, so no chip is ever left alone on a line.
const leadChips = chips.slice(0, -2);
const lastChips = chips.slice(-2);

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

  const renderChip = ({ id, chip }: { id: string | null; chip: string }) => {
    const active = category === id;
    return (
      <button
        key={id ?? "all"}
        type="button"
        aria-pressed={active}
        onClick={() => setCategory(active ? null : id)}
        className={cn(
          "min-h-11 shrink-0 snap-start rounded-full border px-4 text-sm font-semibold outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
          active
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background text-foreground hover:bg-cream-deep",
        )}
      >
        {chip}
      </button>
    );
  };

  return (
    <section aria-label="Избор на въпрос" className="space-y-4">
      <div className="relative -mx-4 md:mx-0">
        <div
          role="group"
          aria-label="Категории"
          className="flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
        >
          {leadChips.map(renderChip)}
          <span className="flex shrink-0 gap-2 pr-8 md:pr-0">{lastChips.map(renderChip)}</span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 fade-cream-right md:hidden"
        />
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
          className="h-[52px] rounded-lg border-border bg-card/85 pl-12 text-base shadow-row focus-visible:ring-3 focus-visible:ring-ring/40 md:text-base"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Нищо не намерих.">Опитай с друга дума.</EmptyState>
      ) : (
        <ul className="grid gap-2 min-[720px]:grid-cols-2">
          {visible.map((q, index) => {
            const selected = q.id === selectedId;
            return (
              <li key={q.id} {...rise(index, "min-[720px]:last:odd:col-span-2")}>
                <button
                  type="button"
                  onClick={() => onSelect(q)}
                  aria-pressed={selected}
                  className={cn(
                    "grid h-full min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-4 py-2 text-left text-base outline-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-soft focus-visible:ring-3 focus-visible:ring-ring/40",
                    selected
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : "border-border bg-card/72 text-foreground shadow-row",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 rounded-full",
                      selected ? "bg-primary-foreground" : categoryDot(q.category),
                    )}
                  />
                  <span className="min-w-0">{q.text}</span>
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
