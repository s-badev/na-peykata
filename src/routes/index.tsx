import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { BenchScene } from "@/components/BenchScene";
import { HelpLine } from "@/components/HelpLine";
import { Button } from "@/components/ui/button";
import { BENCH_SCENE, type Character } from "@/data/characters";
import { APP_NAME, DISCLAIMER } from "@/data/texts";
import { confirmAge, readAgeConfirmed } from "@/lib/age-gate";
import { pageHead } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead(
      APP_NAME,
      "Пейката пред блока е пълна. Избери въпрос и чуй какво ще ти каже кварталът: Баба Гица, Леля Пенка, Бате Жоро, Бай Митко и Ники. Развлечение, не терапия.",
    ),
    links: [{ rel: "preload", as: "image", href: BENCH_SCENE.src, fetchPriority: "high" }],
  }),
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();
  const [adult, setAdult] = useState(false);
  // The 18+ confirmation lives on the device, so it is known only after the page is in the browser.
  const [confirmed, setConfirmed] = useState(false);
  const [waiting, setWaiting] = useState<Character | null>(null);
  const gate = useRef<HTMLDivElement | null>(null);
  const checkbox = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setConfirmed(readAgeConfirmed());
  }, []);

  const openChat = (hero: Character) => navigate({ to: "/chat/$heroId", params: { heroId: hero.id }, search: {} });

  const pickHero = (hero: Character) => {
    if (readAgeConfirmed()) {
      void openChat(hero);
      return;
    }
    // Not confirmed yet: the hero waits while the visitor ticks the 18+ box.
    setWaiting(hero);
    gate.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    checkbox.current?.focus({ preventScroll: true });
  };

  return (
    <AppShell header={false} size="wide">
      <div className="-mx-4 -mt-4 sm:mx-0">
        <BenchScene onPick={pickHero}>
          <h1 className="font-display text-5xl leading-none sm:text-7xl md:text-8xl">{APP_NAME}</h1>
          <p className="mt-1 text-base font-medium sm:mt-2 sm:text-2xl">Пейката пред блока е пълна. Сядай.</p>
        </BenchScene>
      </div>

      <div ref={gate} className="mx-auto mt-5 max-w-xl rounded-3xl bg-card p-5 shadow-soft sm:mt-8 sm:p-7">
        <p className="text-base leading-relaxed">{DISCLAIMER}</p>
        <div className="mt-5 border-t border-border pt-4">
          {confirmed ? (
            <Button size="touch" className="w-full" onClick={() => void navigate({ to: "/home" })}>
              Сядам на пейката
            </Button>
          ) : (
            <div className="space-y-3">
              {waiting ? (
                <p role="status" className="font-quote text-lg italic">
                  {waiting.name} те чака. Само отметни, че си на 18.
                </p>
              ) : null}
              <label htmlFor="adult" className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-semibold">
                <input
                  ref={checkbox}
                  id="adult"
                  type="checkbox"
                  checked={adult}
                  onChange={(event) => setAdult(event.target.checked)}
                  className="size-6 shrink-0 rounded-md accent-primary"
                />
                Навършил съм 18 години
              </label>
              <Button
                size="touch"
                className="w-full"
                disabled={!adult}
                onClick={() => {
                  confirmAge();
                  if (waiting) void openChat(waiting);
                  else void navigate({ to: "/home" });
                }}
              >
                Разбрах
              </Button>
            </div>
          )}
        </div>
      </div>

      <HelpLine className="mt-6" />
    </AppShell>
  );
}
