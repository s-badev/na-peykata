import { Link } from "@tanstack/react-router";
import { ExternalLink, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { crisis } from "@/data/crisis";

/** Static, human-written help screen. No hero, no share, no humour, no content from AI. */
export function CrisisScreen() {
  return (
    <div className="pt-4">
      <h1 className="font-display text-5xl font-extrabold leading-none text-on-backdrop">{crisis.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-on-backdrop">{crisis.text}</p>

      <ul className="mt-6 space-y-3">
        {crisis.rows.map((row) => (
          <li key={row.href} className="rounded-3xl bg-card p-4 shadow-soft">
            <p className="text-sm font-semibold text-muted-foreground">{row.label}</p>
            <p className="mt-0.5">{row.name}</p>
            <a
              href={row.href}
              {...(row.kind === "link" ? { target: "_blank", rel: "noreferrer" } : {})}
              className="mt-1 inline-flex min-h-11 items-center gap-2 text-2xl font-bold text-primary underline underline-offset-4"
            >
              {row.kind === "phone" ? (
                <Phone className="size-5" aria-hidden="true" />
              ) : (
                <ExternalLink className="size-5" aria-hidden="true" />
              )}
              {row.display}
            </a>
          </li>
        ))}
      </ul>

      <Button asChild size="touch" className="mt-6 min-h-14 w-full text-lg">
        <a href={crisis.callHref}>
          <Phone aria-hidden="true" />
          {crisis.callLabel}
        </a>
      </Button>
      <p className="mt-3 text-center">
        <Link
          to="/home"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-on-backdrop underline underline-offset-4"
        >
          {crisis.backLabel}
        </Link>
      </p>
    </div>
  );
}
