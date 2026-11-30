import type { Rule } from "./types.ts";

export function buildContext(rules: readonly Rule[]): string {
  return rules
    .map((rule) => `From ${rule.file}\n\n${rule.body}`)
    .join("\n\n");
}
