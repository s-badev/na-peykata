// Browser-only reads: call after hydration.
const AGE_KEY = "kvartal_age_ok";
let memoryConfirmed = false;

const OPEN_PATHS = ["/", "/pomosht"];

/** Every screen needs the 18+ confirmation except Welcome and the help screen. */
export function requiresAgeGate(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return !OPEN_PATHS.includes(path === "" ? "/" : path);
}

export function readAgeConfirmed(): boolean {
  try {
    if (localStorage.getItem(AGE_KEY) === "1") return true;
  } catch {
    // storage blocked
  }
  return memoryConfirmed;
}

export function confirmAge(): void {
  memoryConfirmed = true;
  try {
    localStorage.setItem(AGE_KEY, "1");
  } catch {
    // kept for this visit only
  }
}
