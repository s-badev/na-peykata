import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { PORTRAIT_SIZE, type Character } from "@/data/characters";
import { heroChatSearch } from "@/lib/search";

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
          className="size-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-4 pt-4 sm:px-4">
        <AccentLine hero={hero} className="mb-2" />
        <h3 className="font-display text-[28px] font-bold leading-none">{hero.name}</h3>
        <p className="mt-1 min-h-[2.6em] text-[11px] font-semibold uppercase leading-[1.3] tracking-wider text-muted-foreground">
          {hero.role}
        </p>
        <p className="relative mt-4 flex min-h-[60px] w-fit max-w-[88%] items-center rounded-[18px] bg-card px-3.5 py-2.5 font-quote text-sm italic leading-[1.4] text-foreground shadow-row">
          <span
            aria-hidden="true"
            className="absolute -top-1 left-4 size-3 rotate-45 rounded-[2px] bg-card"
          />
          <span className="relative">„{hero.caption}“</span>
        </p>
      </div>
    </>
  );
  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={heroChatSearch(carried)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl bg-secondary text-foreground shadow-soft outline-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring"
    >
      {body}
    </Link>
  );
}

/** A compact Home card on phones, with a portrait and scrim from the tablet breakpoint. */
export function BenchCard({ hero, eager }: { hero: Character; eager: boolean }) {
  return (
    <Link
      to="/chat/$heroId"
      params={{ heroId: hero.id }}
      search={heroChatSearch()}
      className="group relative flex min-h-26 items-center gap-3 rounded-2xl bg-secondary p-1.5 pr-3 text-foreground shadow-soft outline-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring md:block md:aspect-[4/5] md:overflow-hidden md:rounded-3xl md:p-0"
    >
      <img
        src={hero.portrait}
        alt=""
        width={PORTRAIT_SIZE}
        height={PORTRAIT_SIZE}
        loading={eager ? "eager" : "lazy"}
        className="size-24 shrink-0 rounded-xl object-cover md:absolute md:inset-0 md:size-full md:rounded-none md:transition-transform md:duration-500 md:group-hover:scale-[1.04]"
        style={{ objectPosition: `${hero.focusX ?? 50}% 22%` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 hidden h-[46%] scrim-plum md:block"
      />
      <div className="min-w-0 flex-1 md:absolute md:inset-x-0 md:bottom-0 md:px-3 md:pb-3 md:text-on-photo">
        <AccentLine hero={hero} className="mb-1.5 md:mb-2" />
        <h3 className="font-display text-[19px] font-bold leading-tight md:text-[22px] md:leading-none">
          {hero.name}
        </h3>
        <p className="mt-1 text-xs font-semibold uppercase leading-[1.3] tracking-wide md:min-h-[2.6em] md:text-[11px]">
          {hero.role}
        </p>
      </div>
      <ChevronRight className="size-5 shrink-0 text-primary md:hidden" aria-hidden="true" />
    </Link>
  );
}
