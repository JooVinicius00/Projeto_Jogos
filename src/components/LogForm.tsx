"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createEntry, type FormState } from "@/app/actions";
import { RatingInput } from "@/components/RatingInput";

const STATUSES = [
  { value: "completed", label: "Zerado" },
  { value: "played", label: "Jogado" },
  { value: "playing", label: "Jogando" },
  { value: "abandoned", label: "Abandonado" },
  { value: "backlog", label: "Quero jogar" },
];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="rounded bg-emerald-500 px-4 py-2 font-medium text-black hover:bg-emerald-400 disabled:opacity-50"
    >
      {pending ? "Salvando..." : "Salvar no diário"}
    </button>
  );
}

export function LogForm({ slug }: { slug: string }) {
  const [state, formAction] = useFormState<FormState, FormData>(createEntry, {});
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="space-y-4 rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
      <h2 className="font-semibold">Registrar no diário</h2>
      <input type="hidden" name="slug" value={slug} />

      <RatingInput />

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-white/60">Status</span>
          <select
            name="status"
            defaultValue="completed"
            className="rounded bg-[#14181c] px-2 py-1.5 ring-1 ring-white/15"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-white/60">Quando</span>
          <input
            type="date"
            name="playedOn"
            defaultValue={today}
            className="rounded bg-[#14181c] px-2 py-1.5 ring-1 ring-white/15"
          />
        </label>
      </div>

      <textarea
        name="review"
        rows={4}
        placeholder="O que você achou?"
        className="w-full rounded bg-[#14181c] p-2 text-sm ring-1 ring-white/15 placeholder:text-white/30"
      />

      <div className="flex flex-wrap gap-4 text-sm text-white/70">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="liked" /> Curti
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="replay" /> Rejogada
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="spoiler" /> Contém spoilers
        </label>
      </div>

      {state.error && <p className="text-sm text-rose-400">{state.error}</p>}

      <SubmitButton />
    </form>
  );
}
