import { parseRuleFile } from "./parse.ts";
import type { Rule } from "./types.ts";

const ruleFiles = import.meta.glob("../../.cursor/rules/*.mdc", {
  eager: true,
  query: "?raw",
  import: "default",
});

export function loadRules(): Rule[] {
  const rules: Rule[] = [];

  for (const [key, raw] of Object.entries(ruleFiles)) {
    if (typeof raw !== "string") continue;
    rules.push(parseRuleFile(toRepoPath(key), raw));
  }

  rules.sort((left, right) => {
    if (left.alwaysApply !== right.alwaysApply) {
      return left.alwaysApply ? -1 : 1;
    }
    return left.title.localeCompare(right.title);
  });

  return rules;
}

function toRepoPath(globKey: string): string {
  const marker = ".cursor/rules/";
  const index = globKey.lastIndexOf(marker);
  if (index === -1) return globKey;
  return globKey.slice(index);
}
