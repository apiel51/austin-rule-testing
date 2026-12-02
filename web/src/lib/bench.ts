const DECIMAL = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

export type SumStatus = "waiting" | "incomplete" | "invalid" | "ready";

export interface SumReady {
  status: "ready";
  sum: string;
}

export interface SumPending {
  status: Exclude<SumStatus, "ready">;
}

export type SumState = SumReady | SumPending;

export function add(a: number, b: number): number {
  return a + b;
}

export function addExampleSource(): string {
  return [
    "export function add(a: number, b: number): number {",
    "  return a + b;",
    "}",
  ].join("\n");
}

export function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!DECIMAL.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return null;
  }
  return value;
}

export function formatSum(value: number): string {
  if (value === 0) {
    return "0";
  }
  if (Number.isInteger(value) && Math.abs(value) < 1e15) {
    return String(value);
  }
  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded);
}

export function sumState(left: string, right: string): SumState {
  const a = parseFiniteNumber(left);
  const b = parseFiniteNumber(right);
  const leftBlank = left.trim().length === 0;
  const rightBlank = right.trim().length === 0;

  if (leftBlank && rightBlank) {
    return { status: "waiting" };
  }
  if ((leftBlank && b !== null) || (rightBlank && a !== null)) {
    return { status: "incomplete" };
  }
  if (a === null || b === null) {
    return { status: "invalid" };
  }
  return { status: "ready", sum: formatSum(add(a, b)) };
}

export function formatBehaviorName(behavior: string): string {
  const collapsed = behavior.trim().replace(/\s+/g, " ");
  const withoutTerminalPunctuation = collapsed.replace(/[.!?]+$/u, "").trim();
  if (withoutTerminalPunctuation.length === 0) {
    return "";
  }
  return (
    withoutTerminalPunctuation.charAt(0).toLowerCase() +
    withoutTerminalPunctuation.slice(1)
  );
}

export function testSnippet(behaviorName: string): string {
  if (behaviorName.length === 0) {
    return "";
  }
  const title = behaviorName.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return `it("${title}", () => {\n  expect(/* behavior */).toBe(/* result */);\n});`;
}

export const behaviorExamples: readonly string[] = [
  "Returns the sum of two numbers.",
  "Rejects a blank test name.",
  "Groups related cases in a describe block.",
];
