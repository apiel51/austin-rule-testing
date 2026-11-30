const STORAGE_KEY = "austin-rule-testing.disabled-rules";

export function readDisabled(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

export function writeDisabled(disabled: ReadonlySet<string>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...disabled]));
}
