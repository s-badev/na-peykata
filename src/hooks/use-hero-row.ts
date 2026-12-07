import { useSyncExternalStore } from "react";

function subscribeToViewport(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export function useHeroRowSize(layout: "home" | "selection") {
  return useSyncExternalStore(
    subscribeToViewport,
    () => {
      const width = window.innerWidth;
      // Match the column breakpoints on the two routes so only the first row is eager.
      if (layout === "home") return width >= 1280 ? 5 : width >= 768 ? 3 : 1;
      return width >= 1100 ? 4 : width >= 640 ? 3 : 2;
    },
    () => (layout === "home" ? 1 : 2),
  );
}
