import { Link } from "@tanstack/react-router";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { heroChatSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

import { AccentLine } from "./HeroPortrait";

/**
 * Hero-select card: the whole portrait on top, then the same text block on every card (accent
 * line, name, role, speech bubble), so names and bubbles line up across a row and no text
 * touches a face. It opens the chat with the question picker; `carried` is set only on /heroes
 * while the "Питаш: ..." note is on screen.
 */
export function HeroCard({
  hero,
  carried,
  eager = false,
}: {
  hero: Character;
  carried?: { id: string } | undefined;
  eager?: boolean;
}) {
  const body = (
    <>
      <div className="relative aspect-square overflow-hidden bg-cream-deep">
        <img
          src={hero.portrait}
          alt={hero.alt}
          width={PORTRAIT_SIZE}
          height={PORTRAIT_SIZE}
          loading={eager ? "eager" : "lazy"}
          className={cn(
            "size-full object-cover object-[center_18%] transition-transform duration-500",
            hero.active ? "group-hover:scale-[1.04]" : "scale-105 blur-[1.5px] grayscale-[85%]",
          )}
        />
        {hero.active ? null : (
          <span className="absolute -right-11 top-5 w-40 rotate-45 bg-primary py-1 text-center text-xs font-bold tracking-[0.2em] text-primary-foreground">
            СКОРО
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pb-4 pt-4 sm:px-4">
        <AccentLine hero={hero} className="mb-2" />
        <h3 className="font-display text-[28px] leading-none">{hero.name}</h3>
        <p className="mt-1 min-h-[2.6em] text-[11px] font-semibold uppercase leading-[1.3] tracking-wider text-muted-foreground">
          {hero.role}
        </p>
        <p
          className={cn(
            "relative mt-4 flex min-h-[60px] w-fit max-w-[88%] items-center rounded-[18px] bg-card px-3.5 py-2.5 font-quote text-sm italic leading-[1.4] text-foreground shadow-row",
            !hero.active && "opacity-70",
          )}
        >
          <span aria-hidden="true" className="absolute -top-1 left-4 size-3 rotate-45 rounded-[2px] bg-card" />
          <span className="relative">„{hero.caption}“</span>
        </p>
      </div>
    </>
  );
  const base = "group flex h-full w-full flex-col overflow-hidden rounded-3xl bg-secondary text-foreground shadow-soft";

  if (!hero.active) {
    return (
      <div className={base} aria-disabled="true">
        {body}
      </div>
    );
  }
  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={heroChatSearch(carried)}
      className={cn(
        base,
        "outline-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring",
      )}
    >
      {body}
    </Link>
  );
}

/**
 * Card in the Home strip "Кой е на пейката": the face stays clear in the upper part, name and
 * role sit in the bottom third on the plum scrim. The caption bubble shows on hover or keyboard
 * focus; on touch screens the first tap shows it and the second tap opens the chat. It never
 * carries a question: the chat opens with the question picker.
 */
export function BenchCard({
  hero,
  open,
  onOpen,
}: {
  hero: Character;
  open: boolean;
  onOpen: () => void;
}) {
  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={heroChatSearch()}
      onClick={(event) => {
        if (!open && window.matchMedia("(hover: none)").matches) {
          event.preventDefault();
          onOpen();
        }
      }}
      className="group relative block aspect-[3/4] overflow-hidden rounded-3xl bg-secondary shadow-soft outline-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring md:aspect-[3/4.2]"
    >
      <img
        src={hero.portrait}
        alt={hero.alt}
        width={PORTRAIT_SIZE}
        height={PORTRAIT_SIZE}
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        style={{ objectPosition: `${hero.focusX ?? 50}% 22%` }}
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[38%] scrim-plum" />
      <div className="absolute inset-x-0 bottom-0 px-4 pb-4 text-on-photo md:px-3 md:pb-3">
        {/* Sits just above the name, over the accent line, well below the chin. */}
        <p
          className={cn(
            "absolute bottom-[calc(100%-6px)] left-4 right-4 w-fit rounded-[18px] bg-card px-3 py-1.5 font-quote text-xs italic leading-snug text-foreground shadow-row transition-opacity duration-200 md:left-3 md:right-3 md:px-2.5 md:text-[11px]",
            open ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
          )}
        >
          <span aria-hidden="true" className="absolute -bottom-1 left-4 size-2.5 rotate-45 rounded-[2px] bg-card" />
          <span className="relative">„{hero.caption}“</span>
        </p>
        <AccentLine hero={hero} className="mb-2" />
        <h3 className="font-display text-[26px] leading-none">{hero.name}</h3>
        <p className="mt-1 min-h-[2.6em] text-[11px] font-semibold uppercase leading-[1.3] tracking-wider">
          {hero.role}
        </p>
      </div>
    </Link>
  );
}
