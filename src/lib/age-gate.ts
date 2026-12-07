// Browser-only reads: call after hydration.
const AGE_KEY = "kvartal_age_ok";
let memoryConfirmed = false;

/** Only the Welcome page is open before the 18+ confirmation. */
export function requiresAgeGate(pathname: string): boolean {
  return pathname.replace(/\/+$/, "") !== "";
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
