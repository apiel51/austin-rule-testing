import type { ReactElement } from "react";
import { NoteForm } from "@/app/note-form";
import { NOTE_LIMIT } from "@/lib/review-note";

export default function Home(): ReactElement {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-6 py-16">
        <header className="flex flex-col gap-3">
          <p className="font-mono text-xs tracking-wide text-zinc-400">
            austin-rule-testing
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Check a note
          </h1>
          <p className="leading-7 text-zinc-400">
            Write a note and send it to the server. A note is accepted when it
            has text and stays within {NOTE_LIMIT} characters.
          </p>
        </header>
        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <NoteForm />
        </section>
      </main>
    </div>
  );
}
