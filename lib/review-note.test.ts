import { describe, expect, it } from "vitest";
import { NOTE_LIMIT, reviewNote } from "./review-note";

describe("reviewNote", () => {
  it("asks for a note when the field is empty", () => {
    expect(reviewNote("   ")).toEqual({ ok: false, message: "Enter a note." });
  });

  it("asks for a note when the field is missing", () => {
    expect(reviewNote(null)).toEqual({ ok: false, message: "Enter a note." });
  });

  it("accepts a note at the length limit", () => {
    expect(reviewNote("a".repeat(NOTE_LIMIT)).ok).toBe(true);
  });

  it("rejects a note past the length limit", () => {
    expect(reviewNote("a".repeat(NOTE_LIMIT + 1))).toEqual({
      ok: false,
      message: `Keep the note to ${NOTE_LIMIT} characters.`,
    });
  });

  it("accepts a note within the length limit", () => {
    expect(reviewNote("Ship the check")).toEqual({
      ok: true,
      note: "Ship the check",
    });
  });

  it("trims a note before accepting it", () => {
    expect(reviewNote("  hello  ")).toEqual({ ok: true, note: "hello" });
  });
});
