"use client";

import { useActionState, useState, type ReactElement } from "react";
import { reviewNoteAction } from "@/app/actions";
import { NOTE_LIMIT, type ReviewState } from "@/lib/review-note";

const initialState: ReviewState = {
  status: "idle",
  message: "Submit a note to see the result.",
};

export function NoteForm(): ReactElement {
  const [note, setNote] = useState("");
  const [state, formAction, pending] = useActionState(
    reviewNoteAction,
    initialState,
  );
  const count = note.trim().length;
  const overLimit = count > NOTE_LIMIT;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="note" className="text-sm font-medium">
          Note
        </label>
        <textarea
          id="note"
          name="note"
          rows={4}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
          }}
          aria-invalid={state.status === "rejected"}
          aria-describedby="note-count note-result"
          className="min-h-28 resize-y rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-base text-foreground outline-none focus-visible:border-white/40"
        />
        <p
          id="note-count"
          className={
            overLimit ? "text-sm text-red-300" : "text-sm text-zinc-400"
          }
        >
          {count} / {NOTE_LIMIT}
        </p>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-full bg-foreground px-5 text-sm font-medium text-background disabled:opacity-60"
      >
        {pending ? "Checking…" : "Check note"}
      </button>
      <div id="note-result" aria-live="polite" className="flex flex-col gap-1">
        <p className="text-sm text-zinc-400">
          {state.status === "accepted"
            ? "Accepted"
            : state.status === "rejected"
              ? "Needs a change"
              : "Waiting"}
        </p>
        <p className="break-words text-base">{state.message}</p>
      </div>
    </form>
  );
}
