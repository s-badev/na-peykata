import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { BenchRow } from "@/components/BenchRow";
import { HelpLine } from "@/components/HelpLine";
import { Button } from "@/components/ui/button";
import { APP_NAME, DISCLAIMER } from "@/data/texts";
import { confirmAge, readAgeConfirmed } from "@/lib/age-gate";
import { pageHead } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      APP_NAME,
      "Избери въпрос и чуй какво ще ти каже кварталът: Баба Гица, Леля Пенка, Бате Жоро, Бай Митко и Ники. Развлечение, не терапия.",
    ),
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();
  const [adult, setAdult] = useState(false);

  // Returning visitors who already confirmed go straight to Home.
  useEffect(() => {
    if (readAgeConfirmed()) void navigate({ to: "/home", replace: true });
  }, [navigate]);

  return (
    <AppShell header={false}>
      <div className="flex min-h-[calc(100vh-4rem)] flex-col justify-center gap-6 py-4">
        <div className="text-center">
          <h1 className="font-display text-6xl leading-none text-primary">{APP_NAME}</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Избери какво те мъчи, а кварталът ще ти отговори.
          </p>
        </div>

        <BenchRow />

        <div className="rounded-3xl bg-card p-5 shadow-soft">
          <p className="text-base leading-relaxed">{DISCLAIMER}</p>
        </div>

        <div className="space-y-3">
          <label htmlFor="adult" className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-semibold">
            <input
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
              void navigate({ to: "/home" });
            }}
          >
            Разбрах
          </Button>
        </div>

        <HelpLine />
      </div>
    </AppShell>
  );
}
