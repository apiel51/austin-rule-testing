export const NOTE_LIMIT = 140;

export type NoteReview =
  | { ok: true; note: string }
  | { ok: false; message: string };

export type ReviewState = {
  status: "idle" | "accepted" | "rejected";
  message: string;
};

export function reviewNote(raw: unknown): NoteReview {
  if (typeof raw !== "string") {
    return { ok: false, message: "Enter a note." };
  }

  const note = raw.trim();
  if (note.length === 0) {
    return { ok: false, message: "Enter a note." };
  }

  if (note.length > NOTE_LIMIT) {
    return {
      ok: false,
      message: `Keep the note to ${NOTE_LIMIT} characters.`,
    };
  }

  return { ok: true, note };
}
