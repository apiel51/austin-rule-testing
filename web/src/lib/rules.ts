export type BenchMode = "rules" | "add" | "names";

export interface RuleAction {
  label: string;
  mode: Exclude<BenchMode, "rules">;
}

export interface Rule {
  id: "general" | "tests" | "typescript";
  title: string;
  file: string;
  scope: string;
  points: readonly string[];
  action?: RuleAction;
}

const RULES: readonly Rule[] = [
  {
    id: "general",
    title: "General",
    file: ".cursor/rules/dummy-general.mdc",
    scope: "Always on",
    points: [
      "Prefer small, focused changes when editing this playground repo.",
      "Treat rules here as examples; replace with real project guidance when needed.",
    ],
  },
  {
    id: "tests",
    title: "Tests",
    file: ".cursor/rules/dummy-tests.mdc",
    scope: "**/*.{test,spec}.{ts,tsx,js,jsx}",
    points: [
      "Name tests after behavior, not implementation details.",
      "Prefer one main assertion per test when practical; use describe blocks to group cases.",
    ],
    action: { label: "Name a test", mode: "names" },
  },
  {
    id: "typescript",
    title: "TypeScript",
    file: ".cursor/rules/dummy-typescript.mdc",
    scope: "**/*.{ts,tsx}",
    points: [
      "Use explicit return types on exported functions.",
      "Avoid any; use unknown and narrow when handling untyped data.",
    ],
    action: { label: "Try add", mode: "add" },
  },
];

export function listRules(): readonly Rule[] {
  return RULES;
}
