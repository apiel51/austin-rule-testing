import { describe, expect, it } from "vitest";
import { listRules } from "./rules";
import {
  add,
  addExampleSource,
  formatBehaviorName,
  formatSum,
  sumState,
  testSnippet,
} from "./bench";

describe("add", () => {
  it("returns the sum of two numbers", () => {
    expect(add(2, 3)).toBe(5);
  });

  it("returns a negative sum when both inputs are negative", () => {
    expect(add(-2, -4)).toBe(-6);
  });
});

describe("add example", () => {
  it("shows the typed signature from the typescript rule", () => {
    expect(addExampleSource()).toContain(
      "export function add(a: number, b: number): number",
    );
  });
});

describe("sumState", () => {
  it("waits when both fields are blank", () => {
    expect(sumState("  ", "")).toEqual({ status: "waiting" });
  });

  it("asks for the other number when only one side is filled", () => {
    expect(sumState("2", "")).toEqual({ status: "incomplete" });
  });

  it("rejects values that are not finite numbers", () => {
    expect(sumState("2px", "3")).toEqual({ status: "invalid" });
  });

  it("sums decimal input", () => {
    expect(sumState("-2", "4.5")).toEqual({ status: "ready", sum: "2.5" });
  });
});

describe("formatSum", () => {
  it("prints negative zero as zero", () => {
    expect(formatSum(-0)).toBe("0");
  });

  it("trims binary float noise", () => {
    expect(formatSum(0.1 + 0.2)).toBe("0.3");
  });
});

describe("formatBehaviorName", () => {
  it("lowercases the first letter and drops a trailing period", () => {
    expect(formatBehaviorName("Returns the sum of two numbers.")).toBe(
      "returns the sum of two numbers",
    );
  });

  it("returns an empty string for blank input", () => {
    expect(formatBehaviorName("   ")).toBe("");
  });

  it("returns an empty string when only punctuation remains", () => {
    expect(formatBehaviorName("...")).toBe("");
  });

  it("collapses internal whitespace", () => {
    expect(formatBehaviorName("keeps   one\nassertion")).toBe(
      "keeps one assertion",
    );
  });
});

describe("testSnippet", () => {
  it("wraps the behavior in an it title", () => {
    expect(testSnippet("returns the sum of two numbers")).toBe(
      'it("returns the sum of two numbers", () => {\n  expect(/* behavior */).toBe(/* result */);\n});',
    );
  });

  it("escapes quotes in the title", () => {
    expect(testSnippet('says "hello"')).toContain('says \\"hello\\"');
  });

  it("returns an empty snippet when there is no behavior name", () => {
    expect(testSnippet("")).toBe("");
  });
});

describe("listRules", () => {
  it("lists the general, test, and typescript rules", () => {
    expect(listRules().map((rule) => rule.id)).toEqual([
      "general",
      "tests",
      "typescript",
    ]);
  });
});
