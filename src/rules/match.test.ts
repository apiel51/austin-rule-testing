import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyRule, matchGlob } from "./match.ts";
import type { Rule } from "./types.ts";

const typescriptGlob = "**/*.{ts,tsx}";
const testGlob = "**/*.{test,spec}.{ts,tsx,js,jsx}";

const alwaysOn: Rule = {
  id: "dummy-general",
  file: ".cursor/rules/dummy-general.mdc",
  description: "Always",
  globs: [],
  alwaysApply: true,
  title: "General (dummy)",
  body: "",
};

const typescriptRule: Rule = {
  id: "dummy-typescript",
  file: ".cursor/rules/dummy-typescript.mdc",
  description: "TypeScript",
  globs: [typescriptGlob],
  alwaysApply: false,
  title: "TypeScript (dummy)",
  body: "",
};

const testsRule: Rule = {
  id: "dummy-tests",
  file: ".cursor/rules/dummy-tests.mdc",
  description: "Tests",
  globs: [testGlob],
  alwaysApply: false,
  title: "Tests (dummy)",
  body: "",
};

test("a component path matches the typescript glob and skips the test glob", () => {
  const path = "src/components/Button.tsx";
  assert.deepEqual(
    [matchGlob(typescriptGlob, path), matchGlob(testGlob, path)],
    [true, false],
  );
});

test("a test path matches both the typescript glob and the test glob", () => {
  const path = "src/components/Button.test.tsx";
  assert.deepEqual(
    [matchGlob(typescriptGlob, path), matchGlob(testGlob, path)],
    [true, true],
  );
});

test("a spec path matches the test glob at any directory depth", () => {
  assert.equal(matchGlob(testGlob, "src/utils/parse.spec.ts"), true);
});

test("a markdown path matches neither file glob", () => {
  assert.deepEqual(
    [matchGlob(typescriptGlob, "README.md"), matchGlob(testGlob, "README.md")],
    [false, false],
  );
});

test("a single star does not cross a directory slash", () => {
  assert.deepEqual(
    [matchGlob("src/*.ts", "src/a.ts"), matchGlob("src/*.ts", "src/a/b.ts")],
    [true, false],
  );
});

test("paths with a leading dot-slash or backslashes still match", () => {
  assert.equal(matchGlob(typescriptGlob, ".\\src\\components\\Button.tsx"), true);
});

test("an empty path does not match a glob", () => {
  assert.equal(matchGlob(typescriptGlob, "   "), false);
});

test("an always-on rule attaches before a path is entered", () => {
  assert.deepEqual(classifyRule(alwaysOn, ""), {
    status: "attached",
    reason: "Always applied",
  });
});

test("a glob rule waits until a path is entered", () => {
  assert.deepEqual(classifyRule(typescriptRule, ""), {
    status: "idle",
    reason: "Enter a path to test this glob",
  });
});

test("a typescript file attaches the typescript rule and skips the test rule", () => {
  const path = "src/components/Button.tsx";
  assert.deepEqual(
    [classifyRule(typescriptRule, path).status, classifyRule(testsRule, path).status],
    ["attached", "skipped"],
  );
});

test("a markdown file skips both file-scoped rules", () => {
  assert.deepEqual(
    [classifyRule(typescriptRule, "README.md").status, classifyRule(testsRule, "README.md").status],
    ["skipped", "skipped"],
  );
});
