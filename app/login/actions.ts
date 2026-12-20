"use server";

import { redirect } from "next/navigation";
import { sessionClient } from "../../lib/session";

export async function login(_: string, form: FormData) {
  const email = form.get("email");
  const password = form.get("password");
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  )
    return "Preencha o e-mail e a senha.";

  const client = await sessionClient(true);
  const unavailable =
    "Não foi possível entrar agora. Tente novamente em instantes.";
  if (!client) return unavailable;
  const { error, data } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error?.status === 429)
    return "Aguarde alguns minutos antes de tentar novamente.";
  if (error?.status === 400 || error?.status === 422)
    return "Confira seu e-mail e sua senha e tente novamente.";
  if (error || !data.session) return unavailable;
  redirect("/conta/louvor");
}

export async function logout() {
  const client = await sessionClient(true);
  const result = await client?.auth.signOut({ scope: "local" });
  if (!result || result.error) redirect("/conta/louvor?erro=sair");
  redirect("/login");
}

export async function socialLogin(provider: "google" | "apple") {
  const client = await sessionClient(true);
  const origin = process.env.SITE_URL;
  if (!client || !origin || !["google", "apple"].includes(provider))
    redirect("/login?erro=provedor");
  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: new URL("/conta/vincular", origin).href,
      skipBrowserRedirect: true,
    },
  });
  if (!data.url || error) redirect("/login?erro=provedor");
  redirect(data.url);
}
