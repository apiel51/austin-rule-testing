import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parseBlocks, parseRuleFile } from "./parse.ts";

test("a rule file keeps its description, glob, scope, title, and body", () => {
  const rule = parseRuleFile(
    ".cursor/rules/dummy-typescript.mdc",
    `---
description: "Typed exports"
globs:
  - "**/*.{ts,tsx}"
alwaysApply: false
---

# TypeScript (dummy)

- Avoid \`any\`.

\`\`\`typescript
export function add(a: number, b: number): number {
  return a + b;
}
\`\`\`
`,
  );

  assert.deepEqual(
    {
      id: rule.id,
      description: rule.description,
      globs: rule.globs,
      alwaysApply: rule.alwaysApply,
      title: rule.title,
      blocks: parseBlocks(rule.body).map((block) => block.type),
    },
    {
      id: "dummy-typescript",
      description: "Typed exports",
      globs: ["**/*.{ts,tsx}"],
      alwaysApply: false,
      title: "TypeScript (dummy)",
      blocks: ["heading", "list", "code"],
    },
  );
});

test("the rule files in this repo keep their titles and scope", () => {
  const directory = new URL("../../.cursor/rules/", import.meta.url);
  const rules = readdirSync(directory)
    .filter((name) => name.endsWith(".mdc"))
    .sort()
    .map((name) =>
      parseRuleFile(
        `.cursor/rules/${name}`,
        readFileSync(new URL(name, directory), "utf8"),
      ),
    );

  assert.deepEqual(
    rules.map((rule) => ({
      id: rule.id,
      title: rule.title,
      alwaysApply: rule.alwaysApply,
      globs: rule.globs,
    })),
    [
      {
        id: "dummy-general",
        title: "General (dummy)",
        alwaysApply: true,
        globs: [],
      },
      {
        id: "dummy-tests",
        title: "Tests (dummy)",
        alwaysApply: false,
        globs: ["**/*.{test,spec}.{ts,tsx,js,jsx}"],
      },
      {
        id: "dummy-typescript",
        title: "TypeScript (dummy)",
        alwaysApply: false,
        globs: ["**/*.{ts,tsx}"],
      },
    ],
  );
});
