import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

import { AppShell } from "@/components/AppShell";
import { BenchScene } from "@/components/BenchScene";
import { HelpLine } from "@/components/HelpLine";
import { Button } from "@/components/ui/button";
import type { Character } from "@/data/characters";
import { APP_DESCRIPTION, APP_NAME, WELCOME_TEXT } from "@/data/texts";
import { confirmAge, readAgeConfirmed } from "@/lib/age-gate";
import { getBenchSceneForPage } from "@/lib/bench-scene";
import { pageHead } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => pageHead(APP_NAME, APP_DESCRIPTION),
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();
  const [adult, setAdult] = useState(false);
  // The 18+ confirmation lives on the device, so it is known only after the page is in the browser.
  const [confirmed, setConfirmed] = useState(false);
  const [waiting, setWaiting] = useState<Character | null>(null);
  const [scene, setScene] = useState<ReturnType<typeof getBenchSceneForPage>>(null);
  const gate = useRef<HTMLDivElement | null>(null);
  const checkbox = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setConfirmed(readAgeConfirmed());
    const selected = getBenchSceneForPage();
    if (selected) preload(selected.src, { as: "image", fetchPriority: "high" });
    setScene(selected);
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
      <BenchScene scene={scene} onPick={pickHero} />

      <div className="mt-6 text-center text-on-backdrop">
        <h1 className="font-display text-[40px] font-extrabold leading-none md:text-[56px]">{APP_NAME}</h1>
        <p className="mt-2 font-quote text-base italic md:text-lg">
          Пейката пред блока е пълна. Сядай.
        </p>
      </div>

      <div
        ref={gate}
        className="mt-6 rounded-3xl bg-card p-7 shadow-soft md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] md:items-center md:gap-10"
      >
        <p className="text-[17px] leading-[1.6]">{WELCOME_TEXT}</p>
        <div className="mt-6 border-t border-border pt-4 md:mt-0 md:border-l md:border-t-0 md:pl-10 md:pt-0">
          {confirmed ? (
            <Button size="touch" className="w-full" onClick={() => void navigate({ to: "/home" })}>
              Сядам на пейката
            </Button>
          ) : (
            <div className="space-y-4">
              {waiting ? (
                <p role="status" className="font-quote text-lg italic">
                  {waiting.name} те чака. Само отметни, че си на 18.
                </p>
              ) : null}
              <label htmlFor="adult" className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-semibold">
                <span className="relative block size-6 shrink-0">
                  <input
                    ref={checkbox}
                    id="adult"
                    type="checkbox"
                    checked={adult}
                    onChange={(event) => setAdult(event.target.checked)}
                    className="peer block size-6 cursor-pointer appearance-none rounded-[6px] border-2 border-muted-foreground bg-card outline-hidden transition-colors checked:border-primary checked:bg-primary focus-visible:ring-3 focus-visible:ring-ring/40"
                  />
                  <Check
                    className="pointer-events-none absolute inset-1 size-4 text-primary-foreground opacity-0 peer-checked:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                </span>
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
