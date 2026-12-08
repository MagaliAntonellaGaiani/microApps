"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type FormState } from "@/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [state, action, pending] = useActionState<FormState, FormData>(isRegister ? register : login, undefined);

  return (
    <form action={action} className="space-y-4">
      {isRegister && (
        <div>
          <label className="label" htmlFor="name">Nombre de tu local</label>
          <input className="input" id="name" name="name" placeholder="Ej: Café Lunares" required />
        </div>
      )}
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" placeholder="vos@email.com" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="password">Contraseña</label>
        <input
          className="input"
          id="password"
          name="password"
          type="password"
          placeholder={isRegister ? "Mínimo 8 caracteres" : "Tu contraseña"}
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
        />
      </div>
      {state?.error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}
      <button className="btn-primary w-full py-3" disabled={pending}>
        {pending ? "Un segundito..." : isRegister ? "Crear mi menú gratis" : "Entrar"}
      </button>
      <p className="text-center text-sm text-ink/60">
        {isRegister ? "¿Ya tenés cuenta? " : "¿Todavía no tenés cuenta? "}
        <Link className="font-semibold text-brand hover:underline" href={isRegister ? "/ingresar" : "/registro"}>
          {isRegister ? "Entrá acá" : "Creala gratis"}
        </Link>
      </p>
    </form>
  );
}
