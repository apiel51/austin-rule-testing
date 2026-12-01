"use server";

import { reviewNote, type ReviewState } from "@/lib/review-note";

export async function reviewNoteAction(
  _previous: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const result = reviewNote(formData.get("note"));
  if (!result.ok) {
    return { status: "rejected", message: result.message };
  }

  return { status: "accepted", message: result.note };
}
