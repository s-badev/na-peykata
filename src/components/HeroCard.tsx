import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { heroChatSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

import { AccentLine } from "./HeroPortrait";

export function HeroCard({
  hero,
  carried,
  eager = false,
  layout = "selection",
}: {
  hero: Character;
  carried?: { id: string } | undefined;
  eager?: boolean;
  layout?: "home" | "selection";
}) {
  const home = layout === "home";

  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={heroChatSearch(carried)}
      aria-label={`${hero.name}, ${hero.role}`}
      className={cn(
        "group flex h-full w-full overflow-hidden rounded-3xl bg-secondary text-foreground shadow-soft outline-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring",
        home
          ? "min-h-33 items-center gap-2 rounded-2xl p-2 md:flex-col md:items-stretch md:gap-0 md:rounded-3xl md:p-0"
          : "flex-col",
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-cream-deep",
          home
            ? "size-24 rounded-xl md:aspect-[4/3] md:h-auto md:w-full md:rounded-none"
            : "aspect-square w-full",
        )}
      >
        <img
          src={hero.portrait}
          alt=""
          width={PORTRAIT_SIZE}
          height={PORTRAIT_SIZE}
          loading={eager ? "eager" : "lazy"}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          style={{ objectPosition: `${hero.focusX ?? 50}% ${hero.focusY ?? 18}%` }}
        />
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          home ? "md:px-4 md:pb-3 md:pt-3" : "px-3 pb-4 pt-4 sm:px-4",
        )}
      >
        <AccentLine hero={hero} className={home ? "mb-1.5 md:mb-2" : "mb-2"} />
        <h3
          className={cn(
            "font-display font-bold",
            home ? "text-[19px] md:text-[22px]" : "text-[28px]",
            "leading-none",
          )}
        >
          {hero.name}
        </h3>
        <p
          className={cn(
            "mt-1 text-[11px] font-semibold uppercase leading-[1.3] tracking-wider text-muted-foreground",
            home ? "md:min-h-[2.6em]" : "min-h-[2.6em]",
          )}
        >
          {hero.role}
        </p>
        <div className={home ? "mt-auto pt-2 md:pt-3" : "mt-auto pt-4"}>
          <blockquote
            className={cn(
              "relative flex w-fit items-center bg-card font-quote italic text-foreground shadow-row",
              home
                ? "max-w-full rounded-xl px-2.5 py-1 text-[13px] md:min-h-18 md:rounded-[18px] md:px-3 md:py-2"
                : "min-h-[60px] max-w-[88%] rounded-[18px] px-3.5 py-2.5 text-sm",
              "leading-[1.4]",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute -top-1 left-4 size-3 rotate-45 rounded-[2px] bg-card",
                home && "hidden md:block",
              )}
            />
            <span
              className={cn(
                "relative min-w-0 wrap-anywhere",
                home && "line-clamp-2 md:line-clamp-3",
              )}
            >
              „{hero.caption}“
            </span>
          </blockquote>
        </div>
      </div>
      {home && (
        <ChevronRight className="size-5 shrink-0 text-primary md:hidden" aria-hidden="true" />
      )}
    </Link>
  );
}
