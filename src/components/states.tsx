import { RefreshCw, SearchX, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Зареждане">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-2xl" />
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-3xl bg-card p-6 text-center shadow-soft" role="alert">
      <WifiOff className="mx-auto size-8 text-primary" aria-hidden="true" />
      <h2 className="mt-3 font-display text-3xl font-bold">Кварталът нещо не отговаря</h2>
      <p className="mt-1 text-muted-foreground">
        Не успяхме да заредим въпросите и отговорите. Провери връзката си и опитай пак.
      </p>
      <Button size="touch" className="mt-4 w-full" onClick={onRetry}>
        <RefreshCw aria-hidden="true" />
        Опитай пак
      </Button>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/90 p-6 text-center">
      <SearchX className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
      <p className="mt-2 font-semibold">{title}</p>
      {children ? <div className="mt-1 text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}
