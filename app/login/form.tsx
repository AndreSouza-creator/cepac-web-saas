"use client";

import { useActionState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { login } from "./actions";

export default function LoginForm() {
  const [message, action, pending] = useActionState(login, "");
  return (
    <form action={action}>
      <label>
        E-mail
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Senha
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {message && <p role="alert">{message}</p>}
      <button className="btn red" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"} <FiArrowRight aria-hidden />
      </button>
    </form>
  );
}
