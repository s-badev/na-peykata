import { Link, useRouter } from "@tanstack/react-router";
import type { MouseEvent, ReactNode } from "react";

import { benchBackDistance } from "@/lib/bench-history";

export function BenchLink({
  children,
  className,
  "aria-label": label,
}: {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const { history } = useRouter();

  function returnToBench(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const distance = benchBackDistance(history.location);
    if (distance === 0) return;
    event.preventDefault();
    history.go(-distance);
  }

  return (
    <Link to="/home" search={{}} onClick={returnToBench} aria-label={label} className={className}>
      {children}
    </Link>
  );
}
