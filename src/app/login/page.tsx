"use client";

import { useFormState, useFormStatus } from "react-dom";
import { login, type FormState } from "@/app/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="w-full rounded bg-emerald-500 px-4 py-2 font-medium text-black hover:bg-emerald-400 disabled:opacity-50"
    >
      {pending ? "Entrando..." : "Entrar"}
    </button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState<FormState, FormData>(login, {});

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Entrar</h1>
      <p className="text-sm text-white/60">
        Login de demonstração: informe um usuário e a conta é criada na hora, sem senha.
      </p>
      <form action={formAction} className="space-y-3">
        <label className="block space-y-1">
          <span className="text-sm text-white/70">Usuário</span>
          <input
            name="username"
            required
            placeholder="joaovinicius"
            className="w-full rounded bg-white/5 px-3 py-2 ring-1 ring-white/15 placeholder:text-white/30"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-white/70">Nome de exibição (opcional)</span>
          <input
            name="name"
            placeholder="João Vinícius"
            className="w-full rounded bg-white/5 px-3 py-2 ring-1 ring-white/15 placeholder:text-white/30"
          />
        </label>
        {state.error && <p className="text-sm text-rose-400">{state.error}</p>}
        <SubmitButton />
      </form>
    </div>
  );
}
